"""
===============================================================
  Salat Posture Detection — Flask REST API Backend
  Endpoints:
    POST /predict/image   — single image upload
    POST /predict/video   — video file upload
    POST /predict/frame   — base64 webcam frame (JSON)
  
  Place this file inside:
    Project_FYP/frontend/backend/app.py
  
  Run:
    cd Project_FYP/frontend/backend
    pip install flask flask-cors mediapipe opencv-python joblib numpy
    python app.py
===============================================================
"""

import base64
import os
import tempfile
import traceback
from collections import Counter
from pathlib import Path

import cv2
import joblib
import mediapipe as mp
import numpy as np
from flask import Flask, jsonify, request, make_response
from flask_cors import CORS

# ── AUTH imports ──────────────────────────────────────────────────────────────
import random
import smtplib
import ssl
from datetime import datetime, timedelta, timezone
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

import bcrypt
import jwt
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()  # reads .env file

# ─────────────────────────────────────────────────────────────────────────────
#  CONFIG — adjust MODEL_DIR if needed
# ─────────────────────────────────────────────────────────────────────────────
BASE_DIR  = Path(__file__).resolve().parent

MODEL_DIR = BASE_DIR   # ✅ ADD THIS LINE

MODEL_PATH = "salat_classifier.pkl"
MLP_MODEL_PATH = "salat_mlp.pkl"
LABEL_ENCODER_PATH = "label_encoder.pkl"

# Alternative: set an absolute path here
# MODEL_DIR = Path(r"C:\Users\aliza\OneDrive\Documents\MyCocoProject\models")

CONF_THRESH   = 0.50   # minimum confidence to return a label
VIDEO_EVERY_N = 10     # sample every N frames from a video (speed vs detail)

# ─────────────────────────────────────────────────────────────────────────────
#  LOAD MODELS
# ─────────────────────────────────────────────────────────────────────────────
print("Loading models from:", MODEL_DIR)
try:
    rf_model = joblib.load(str(MODEL_DIR / "salat_classifier.pkl"))
    le       = joblib.load(str(MODEL_DIR / "label_encoder.pkl"))
    print("✅ Models loaded. Classes:", list(le.classes_))
except Exception as e:
    print("❌ ERROR loading models:", e)
    raise SystemExit(1)

# ─────────────────────────────────────────────────────────────────────────────
#  MEDIAPIPE POSE
# ─────────────────────────────────────────────────────────────────────────────
mp_pose = mp.solutions.pose

POSE_IMAGE = mp_pose.Pose(
    static_image_mode=True,
    model_complexity=1,
    min_detection_confidence=0.5,
)

POSE_VIDEO = mp_pose.Pose(
    static_image_mode=False,
    model_complexity=1,
    enable_segmentation=False,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5,
)

DISPLAY_NAMES = {
    "qiyam":   "Qiyam (Standing)",
    "ruku":    "Ruku (Bowing)",
    "sujud":   "Sujud (Prostration)",
    "sitting": "Sitting (Tashahhud)",
    "takbeer": "Takbeer",
}

# ─────────────────────────────────────────────────────────────────────────────
#  FEATURE EXTRACTION  — must be IDENTICAL to trainingModel.py
# ─────────────────────────────────────────────────────────────────────────────

def angle_between(a, b, c):
    a, b, c = np.array(a), np.array(b), np.array(c)
    ba  = a - b
    bc  = c - b
    cos = np.dot(ba, bc) / (np.linalg.norm(ba) * np.linalg.norm(bc) + 1e-9)
    return np.degrees(np.arccos(np.clip(cos, -1.0, 1.0)))


def extract_features(landmarks):
    """123-feature vector: 99 raw coords + 24 engineered angles/ratios."""
    if landmarks is None:
        return None

    lm = landmarks.landmark
    H  = mp_pose.PoseLandmark

    coords = []
    for l in lm:
        coords.extend([l.x, l.y, l.visibility])

    def pt(idx):
        return [lm[idx].x, lm[idx].y]

    mid_shoulder = [(lm[H.LEFT_SHOULDER].x + lm[H.RIGHT_SHOULDER].x) / 2,
                    (lm[H.LEFT_SHOULDER].y + lm[H.RIGHT_SHOULDER].y) / 2]
    mid_hip      = [(lm[H.LEFT_HIP].x      + lm[H.RIGHT_HIP].x)      / 2,
                    (lm[H.LEFT_HIP].y      + lm[H.RIGHT_HIP].y)      / 2]
    mid_knee     = [(lm[H.LEFT_KNEE].x     + lm[H.RIGHT_KNEE].x)     / 2,
                    (lm[H.LEFT_KNEE].y     + lm[H.RIGHT_KNEE].y)     / 2]
    mid_ankle    = [(lm[H.LEFT_ANKLE].x    + lm[H.RIGHT_ANKLE].x)    / 2,
                    (lm[H.LEFT_ANKLE].y    + lm[H.RIGHT_ANKLE].y)    / 2]
    mid_wrist    = [(lm[H.LEFT_WRIST].x    + lm[H.RIGHT_WRIST].x)    / 2,
                    (lm[H.LEFT_WRIST].y    + lm[H.RIGHT_WRIST].y)    / 2]

    spine_vec  = [mid_shoulder[0] - mid_hip[0], mid_shoulder[1] - mid_hip[1]]
    vertical   = [0, -1]
    cos_a      = np.dot(spine_vec, vertical) / (np.linalg.norm(spine_vec) + 1e-9)
    torso_tilt = np.degrees(np.arccos(np.clip(cos_a, -1.0, 1.0)))

    shoulder_hip_dy  = abs(mid_shoulder[1] - mid_hip[1])
    shoulder_hip_dx  = abs(mid_shoulder[0] - mid_hip[0]) + 1e-9
    back_horiz_ratio = shoulder_hip_dy / shoulder_hip_dx

    angles = [
        angle_between(mid_shoulder, mid_hip, mid_knee),
        angle_between(pt(H.LEFT_SHOULDER),  pt(H.LEFT_HIP),  pt(H.LEFT_KNEE)),
        angle_between(pt(H.RIGHT_SHOULDER), pt(H.RIGHT_HIP), pt(H.RIGHT_KNEE)),
        angle_between(pt(H.LEFT_HIP),  pt(H.LEFT_KNEE),  pt(H.LEFT_ANKLE)),
        angle_between(pt(H.RIGHT_HIP), pt(H.RIGHT_KNEE), pt(H.RIGHT_ANKLE)),
        angle_between(pt(H.LEFT_SHOULDER),  pt(H.LEFT_ELBOW),  pt(H.LEFT_WRIST)),
        angle_between(pt(H.RIGHT_SHOULDER), pt(H.RIGHT_ELBOW), pt(H.RIGHT_WRIST)),
        angle_between(pt(H.LEFT_ELBOW),  pt(H.LEFT_SHOULDER),  pt(H.LEFT_HIP)),
        angle_between(pt(H.RIGHT_ELBOW), pt(H.RIGHT_SHOULDER), pt(H.RIGHT_HIP)),
        shoulder_hip_dy,
        shoulder_hip_dx - 1e-9,
        lm[H.NOSE].y - mid_hip[1],
        mid_wrist[1] - mid_knee[1],
        angle_between(mid_shoulder, mid_hip, mid_ankle),
        torso_tilt,
        back_horiz_ratio,
        abs(lm[H.NOSE].y - mid_knee[1]),
        mid_hip[1],
        abs(mid_shoulder[0] - mid_ankle[0]),
        abs(mid_knee[1] - mid_shoulder[1]),
        mid_wrist[1] - mid_hip[1],
        abs(mid_hip[1] - mid_ankle[1]),
        abs(lm[H.NOSE].y - mid_wrist[1]),
        angle_between(mid_shoulder, mid_hip, mid_knee),
    ]

    return coords + angles  # 99 + 24 = 123


def predict_posture(landmarks):
    """Return (label, confidence_pct_int, all_probs_dict)."""
    features = extract_features(landmarks)
    if features is None:
        return None, 0, {}

    feat_arr = np.array(features).reshape(1, -1)
    proba    = rf_model.predict_proba(feat_arr)[0]
    class_id = int(np.argmax(proba))
    conf     = float(proba[class_id])
    label    = le.inverse_transform([class_id])[0]
    all_probs = {cls: float(p) for cls, p in zip(le.classes_, proba)}

    if conf < CONF_THRESH:
        return None, 0, all_probs

    return label, round(conf * 100), all_probs


def frame_to_rgb(frame_bgr):
    return cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)


# ─────────────────────────────────────────────────────────────────────────────
#  FLASK APP
# ─────────────────────────────────────────────────────────────────────────────
app = Flask(__name__)
CORS(app, supports_credentials=True, origins=["http://localhost:5173"])  # allow cookies from React

# ── MONGODB CONNECTION ────────────────────────────────────────────────────────
try:
    mongo_client = MongoClient(os.getenv("MONGO_URI"), serverSelectionTimeoutMS=5000)
    mongo_client.server_info()  # force connection check
    db        = mongo_client[os.getenv("MONGO_DB", "ppv_db")]
    users_col = db["users"]
    otps_col  = db["otps"]
    print("✅ MongoDB connected")
except Exception as e:
    print("❌ MongoDB connection failed:", e)
    users_col = None
    otps_col  = None

# ── AUTH CONFIG ───────────────────────────────────────────────────────────────
JWT_SECRET      = os.getenv("JWT_SECRET", "change_this_secret")
JWT_EXPIRES_DAYS = int(os.getenv("JWT_EXPIRES_DAYS", 7))
EMAIL_USER      = os.getenv("EMAIL_USER")
EMAIL_PASS      = os.getenv("EMAIL_PASS")

# ── AUTH HELPERS ──────────────────────────────────────────────────────────────

def gen_otp():
    # 6-digit numeric OTP
    return str(random.randint(100000, 999999))

def hash_password(plain):
    # bcrypt hash
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()

def check_password(plain, hashed):
    # verify bcrypt hash
    return bcrypt.checkpw(plain.encode(), hashed.encode())

def make_token(user_id):
    # sign JWT with expiry
    payload = {
        "id":  str(user_id),
        "exp": datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRES_DAYS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def send_otp_email(to_email, otp, otp_type):
    # send OTP via Mailtrap (testing inbox)
    subject = (
        "Verify your PPV account" if otp_type == "register"
        else "Reset your PPV password"
    )
    html = f"""
    <div style="font-family:sans-serif;max-width:400px">
      <h2 style="color:#0f3d3e">Prayer Posture Validator</h2>
      <p>Your OTP code is:</p>
      <h1 style="letter-spacing:8px;color:#22c55e">{otp}</h1>
      <p>Expires in <strong>5 minutes</strong>.</p>
      <p style="color:#888;font-size:12px">If you did not request this, ignore this email.</p>
    </div>
    """
    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"]    = EMAIL_USER
    msg["To"]      = to_email
    msg.attach(MIMEText(html, "html"))

    # Gmail SMTP — sends to real email address
    ctx = ssl.create_default_context()
    with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=ctx) as s:
        s.login(EMAIL_USER, EMAIL_PASS)
        s.sendmail(EMAIL_USER, to_email, msg.as_string())

def save_otp(email, otp, otp_type):
    # delete old OTPs for same email+type, then insert fresh one
    otps_col.delete_many({"email": email, "type": otp_type})
    otps_col.insert_one({
        "email":      email,
        "otp":        otp,
        "type":       otp_type,
        "used":       False,
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=10),
        "created_at": datetime.now(timezone.utc),
    })

def get_valid_otp(email, otp_code, otp_type):
    # fetch unused, unexpired, matching OTP record
    record = otps_col.find_one({
        "email": email,
        "type":  otp_type,
        "otp":   otp_code,
        "used":  False,
    })
    if not record:
        return None, "OTP not found or already used"
    if record["expires_at"].replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        return None, "OTP expired"
    return record, None


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "classes": list(le.classes_)})


# ── IMAGE ────────────────────────────────────────────────────────────────────
@app.route("/predict/image", methods=["POST"])
def predict_image():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file uploaded"}), 400

        f = request.files["file"]
        img_bytes = np.frombuffer(f.read(), np.uint8)
        frame     = cv2.imdecode(img_bytes, cv2.IMREAD_COLOR)
        if frame is None:
            return jsonify({"error": "Could not decode image"}), 400

        rgb    = frame_to_rgb(frame)
        result = POSE_IMAGE.process(rgb)

        label, conf, all_probs = predict_posture(
            result.pose_landmarks if result.pose_landmarks else None
        )

        if label is None:
            return jsonify({
                "error": "No person detected or confidence too low",
                "all_probs": all_probs,
            })

        return jsonify({
            "posture":    label,
            "confidence": conf,
            "all_probs":  all_probs,
        })

    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Server error during image analysis"}), 500


# ── VIDEO ────────────────────────────────────────────────────────────────────
@app.route("/predict/video", methods=["POST"])
def predict_video():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file uploaded"}), 400

        f = request.files["file"]

        # Save to a temp file — OpenCV needs a file path
        suffix = Path(f.filename).suffix or ".mp4"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            f.save(tmp.name)
            tmp_path = tmp.name

        cap = cv2.VideoCapture(tmp_path)
        if not cap.isOpened():
            os.unlink(tmp_path)
            return jsonify({"error": "Could not open video file"}), 400

        fps_vid  = cap.get(cv2.CAP_PROP_FPS) or 25
        total_fr = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        duration = round(total_fr / fps_vid, 1)

        frames_out  = []
        frame_idx   = 0
        label_votes = []

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            if frame_idx % VIDEO_EVERY_N == 0:
                rgb    = frame_to_rgb(frame)
                result = POSE_VIDEO.process(rgb)
                label, conf, _ = predict_posture(
                    result.pose_landmarks if result.pose_landmarks else None
                )
                time_sec = round(frame_idx / fps_vid, 2)
                frames_out.append({
                    "frame_num":  frame_idx,
                    "time_sec":   time_sec,
                    "posture":    label,
                    "confidence": conf,
                })
                if label:
                    label_votes.append(label)

            frame_idx += 1

        cap.release()
        os.unlink(tmp_path)

        if not label_votes:
            return jsonify({"error": "No postures detected in video"})

        summary = Counter(label_votes).most_common(1)[0][0]

        return jsonify({
            "summary_posture": summary,
            "duration_sec":    duration,
            "frames":          frames_out,
        })

    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Server error during video analysis"}), 500


# ── WEBCAM FRAME (base64 JSON) ───────────────────────────────────────────────
@app.route("/predict/frame", methods=["POST"])
def predict_frame():
    try:
        data = request.get_json(force=True)
        if not data or "frame" not in data:
            return jsonify({"error": "No frame data"}), 400

        b64 = data["frame"]
        # Strip data-URL prefix if present: "data:image/jpeg;base64,..."
        if "," in b64:
            b64 = b64.split(",", 1)[1]

        img_bytes = base64.b64decode(b64)
        img_arr   = np.frombuffer(img_bytes, np.uint8)
        frame     = cv2.imdecode(img_arr, cv2.IMREAD_COLOR)
        if frame is None:
            return jsonify({"error": "Could not decode frame"}), 400

        rgb    = frame_to_rgb(frame)
        result = POSE_VIDEO.process(rgb)

        label, conf, all_probs = predict_posture(
            result.pose_landmarks if result.pose_landmarks else None
        )

        return jsonify({
            "posture":    label,
            "confidence": conf,
            "all_probs":  all_probs,
        })

    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Server error processing frame"}), 500


# ─────────────────────────────────────────────────────────────────────────────
#  AUTH ROUTES
# ─────────────────────────────────────────────────────────────────────────────

# ── RATE LIMIT HELPER ─────────────────────────────────────────────────────────
def check_rate_limit(email, otp_type):
    # max 3 OTP requests per 10 minutes per email+type
    window_start = datetime.now(timezone.utc) - timedelta(minutes=10)
    count = otps_col.count_documents({
        "email":      email,
        "type":       otp_type,
        "created_at": {"$gte": window_start},
    })
    return count >= 3  # True = rate limited

# ── POST /api/auth/send-otp ───────────────────────────────────────────────────
# Request:  { "name": "Ali", "email": "ali@test.com", "password": "abc123", "type": "register" }
# Response: { "message": "OTP sent to email" }
# Errors:   { "message": "Email already registered" } 400
#           { "message": "Too many OTP requests. Try again in 10 minutes." } 429
@app.route("/api/auth/send-otp", methods=["POST"])
def send_otp():
    try:
        body      = request.get_json(force=True)
        email     = body.get("email", "").lower().strip()
        otp_type  = body.get("type", "register")

        if not email:
            return jsonify({"message": "Email is required"}), 400

        # check email exists for register
        if otp_type == "register" and users_col.find_one({"email": email}):
            return jsonify({"message": "Email already registered"}), 400

        # check email exists for reset
        if otp_type == "reset" and not users_col.find_one({"email": email}):
            return jsonify({"message": "No account with this email"}), 404

        # rate limit: max 3 requests per 10 min
        if check_rate_limit(email, otp_type):
            return jsonify({"message": "Too many OTP requests. Try again in 10 minutes."}), 429

        # generate OTP with 5 min expiry
        otp         = gen_otp()
        expires_at  = datetime.now(timezone.utc) + timedelta(minutes=5)
        created_at  = datetime.now(timezone.utc)

        # delete old unused OTPs for this email+type
        otps_col.delete_many({"email": email, "type": otp_type, "used": False})

        # save new OTP
        otps_col.insert_one({
            "email":      email,
            "otp":        otp,
            "type":       otp_type,
            "used":       False,
            "expires_at": expires_at,
            "created_at": created_at,
        })

        # send email via Mailtrap
        send_otp_email(email, otp, otp_type)

        return jsonify({"message": "OTP sent to email"})

    except Exception:
        traceback.print_exc()
        return jsonify({"message": "Failed to send OTP"}), 500


# ── POST /api/auth/verify-otp ─────────────────────────────────────────────────
# Request:  { "name": "Ali", "email": "ali@test.com", "password": "abc123",
#             "dob": "2000-01-01", "sect": "Sunni", "otp": "482910" }
# Response: { "message": "Account created successfully",
#             "token": "<jwt>",
#             "user": { "name": "Ali", "email": "ali@test.com" } }
# Errors:   { "message": "Invalid OTP" } 400
#           { "message": "OTP expired" } 400
@app.route("/api/auth/verify-otp", methods=["POST"])
def verify_otp():
    try:
        body     = request.get_json(force=True)
        email    = body.get("email", "").lower().strip()
        otp_code = body.get("otp", "").strip()
        name     = body.get("name", "").strip()
        password = body.get("password", "")
        dob      = body.get("dob", "")
        sect     = body.get("sect", "Sunni")

        if not all([email, otp_code, name, password, dob]):
            return jsonify({"message": "All fields required"}), 400

        # find OTP record
        record = otps_col.find_one({
            "email": email,
            "type":  "register",
            "used":  False,
        })

        if not record:
            return jsonify({"message": "OTP not found. Please request a new one."}), 400

        # check expiry (5 min)
        expires_at = record["expires_at"]
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at < datetime.now(timezone.utc):
            return jsonify({"message": "OTP expired. Please request a new one."}), 400

        # check OTP value
        if record["otp"] != otp_code:
            return jsonify({"message": "Invalid OTP"}), 400

        # hash password + create user
        user_id = users_col.insert_one({
            "name":        name,
            "email":       email,
            "password":    hash_password(password),
            "dob":         dob,
            "sect":        sect,
            "is_verified": True,
            "created_at":  datetime.now(timezone.utc),
        }).inserted_id

        # mark OTP as used
        otps_col.update_one({"_id": record["_id"]}, {"$set": {"used": True}})

        return jsonify({
            "message": "Account created successfully",
            "token":   make_token(user_id),
            "user":    {"name": name, "email": email},
        }), 201

    except Exception:
        traceback.print_exc()
        return jsonify({"message": "Registration failed"}), 500


# ── MIDDLEWARE: checkJWT ─────────────────────────────────────────────────────
# Usage: add @checkJWT above any route that requires login
# Reads JWT from httpOnly cookie named "ppv_token"
# On success: injects g.current_user into request context
from flask import g
from functools import wraps

def checkJWT(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.cookies.get("ppv_token")  # read httpOnly cookie

        if not token:
            return jsonify({"message": "Access denied. Please log in."}), 401

        try:
            payload      = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            user         = users_col.find_one({"_id": __import__("bson").ObjectId(payload["id"])})
            if not user:
                return jsonify({"message": "User no longer exists. Please log in again."}), 401
            g.current_user = user   # available as g.current_user inside protected route
        except jwt.ExpiredSignatureError:
            return jsonify({"message": "Session expired. Please log in again."}), 401
        except jwt.InvalidTokenError:
            return jsonify({"message": "Invalid session. Please log in again."}), 401
        except Exception:
            return jsonify({"message": "Authentication failed. Please log in again."}), 401

        return f(*args, **kwargs)
    return decorated


# ── POST /api/auth/login ──────────────────────────────────────────────────────
# Request:  { "email": "ali@test.com", "password": "abc123" }
# Response: sets httpOnly cookie "ppv_token" + returns user info
#           { "message": "Login successful", "user": { "name": "Ali", "email": "ali@test.com" } }
# Errors:   { "message": "Please enter your email." }                    400
#           { "message": "Please enter your password." }                 400
#           { "message": "No account found with this email." }           404
#           { "message": "Incorrect password. Please try again." }       401
@app.route("/api/auth/login", methods=["POST"])
def login():
    try:
        body     = request.get_json(force=True)
        email    = body.get("email", "").lower().strip()
        password = body.get("password", "")

        # clear field-level errors
        if not email:
            return jsonify({"message": "Please enter your email."}), 400
        if not password:
            return jsonify({"message": "Please enter your password."}), 400

        user = users_col.find_one({"email": email})
        if not user:
            return jsonify({"message": "No account found with this email."}), 404

        if not check_password(password, user["password"]):
            return jsonify({"message": "Incorrect password. Please try again."}), 401

        token = make_token(user["_id"])

        # set JWT in httpOnly cookie (JS cannot read it — XSS safe)
        resp = make_response(jsonify({
            "message": "Login successful",
            "user":    {"name": user["name"], "email": user["email"]},
        }))
        resp.set_cookie(
            "ppv_token",
            token,
            httponly=True,        # JS cannot access
            secure=False,         # set True in production (HTTPS only)
            samesite="Lax",       # CSRF protection
            max_age=60 * 60 * 24 * JWT_EXPIRES_DAYS,  # days → seconds
        )
        return resp

    except Exception:
        traceback.print_exc()
        return jsonify({"message": "Something went wrong. Please try again."}), 500


# ── GET /api/auth/logout ──────────────────────────────────────────────────────
# Response: { "message": "Logged out successfully" }
# Clears the httpOnly cookie
@app.route("/api/auth/logout", methods=["GET"])
def logout():
    resp = make_response(jsonify({"message": "Logged out successfully"}))
    resp.set_cookie("ppv_token", "", max_age=0)  # expire cookie immediately
    return resp


# ── GET /api/auth/me ──────────────────────────────────────────────────────────
# Protected route example — returns logged-in user info
# Response: { "name": "Ali", "email": "ali@test.com" }
@app.route("/api/auth/me", methods=["GET"])
@checkJWT
def get_me():
    user = g.current_user
    return jsonify({
        "name":  user["name"],
        "email": user["email"],
        "sect":  user.get("sect", ""),
        "dob":   str(user.get("dob", "")),
    })


# ── POST /api/forgot-password/send-otp ───────────────────────────────────────
# Request:  { "email": "ali@test.com" }
# Response: { "message": "OTP sent to email" }
@app.route("/api/forgot-password/send-otp", methods=["POST"])
def forgot_send_otp():
    try:
        body  = request.get_json(force=True)
        email = body.get("email", "").lower().strip()

        if not email:
            return jsonify({"message": "Email is required"}), 400

        if not users_col.find_one({"email": email}):
            return jsonify({"message": "No account with this email"}), 404

        if check_rate_limit(email, "reset"):
            return jsonify({"message": "Too many OTP requests. Try again in 10 minutes."}), 429

        otp = gen_otp()
        otps_col.delete_many({"email": email, "type": "reset", "used": False})
        otps_col.insert_one({
            "email":      email,
            "otp":        otp,
            "type":       "reset",
            "used":       False,
            "expires_at": datetime.now(timezone.utc) + timedelta(minutes=5),
            "created_at": datetime.now(timezone.utc),
        })
        send_otp_email(email, otp, "reset")

        return jsonify({"message": "OTP sent to email"})
    except Exception:
        traceback.print_exc()
        return jsonify({"message": "Failed to send OTP"}), 500


# ── POST /api/forgot-password/verify-otp ─────────────────────────────────────
# Request:  { "email": "ali@test.com", "otp": "482910" }
# Response: { "message": "OTP verified" }
@app.route("/api/forgot-password/verify-otp", methods=["POST"])
def forgot_verify_otp():
    try:
        body     = request.get_json(force=True)
        email    = body.get("email", "").lower().strip()
        otp_code = body.get("otp", "").strip()

        record = otps_col.find_one({"email": email, "type": "reset", "used": False})
        if not record:
            return jsonify({"message": "OTP not found"}), 400

        expires_at = record["expires_at"]
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at < datetime.now(timezone.utc):
            return jsonify({"message": "OTP expired"}), 400

        if record["otp"] != otp_code:
            return jsonify({"message": "Invalid OTP"}), 400

        return jsonify({"message": "OTP verified"})
    except Exception:
        traceback.print_exc()
        return jsonify({"message": "Verification failed"}), 500


# ── POST /api/forgot-password/reset ──────────────────────────────────────────
# Request:  { "email": "ali@test.com", "otp": "482910", "newPassword": "newpass123" }
# Response: { "message": "Password reset successful" }
@app.route("/api/forgot-password/reset", methods=["POST"])
def reset_password():
    try:
        body         = request.get_json(force=True)
        email        = body.get("email", "").lower().strip()
        otp_code     = body.get("otp", "").strip()
        new_password = body.get("newPassword", "")

        record = otps_col.find_one({"email": email, "type": "reset", "used": False})
        if not record:
            return jsonify({"message": "OTP not found"}), 400

        expires_at = record["expires_at"]
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at < datetime.now(timezone.utc):
            return jsonify({"message": "OTP expired"}), 400

        if record["otp"] != otp_code:
            return jsonify({"message": "Invalid OTP"}), 400

        users_col.update_one(
            {"email": email},
            {"$set": {"password": hash_password(new_password)}}
        )
        otps_col.update_one({"_id": record["_id"]}, {"$set": {"used": True}})

        return jsonify({"message": "Password reset successful"})
    except Exception:
        traceback.print_exc()
        return jsonify({"message": "Reset failed"}), 500


# ─────────────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("\nSalat Posture API running on http://localhost:5000\n")
    app.run(host="0.0.0.0", port=5000, debug=False)
