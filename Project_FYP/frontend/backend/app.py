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
from flask import Flask, jsonify, request
from flask_cors import CORS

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
CORS(app)   # allow all origins (React dev server on :5173)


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
if __name__ == "__main__":
    print("\n🚀 Salat Posture API running on http://localhost:5000\n")
    app.run(host="0.0.0.0", port=5000, debug=False)
