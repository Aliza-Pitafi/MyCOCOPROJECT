# Salat Posture Detection — Backend Setup

## Folder structure expected

```
Project_FYP/
├── models/
│   ├── salat_classifier.pkl
│   ├── label_encoder.pkl
│   └── yolov8n.pt
└── frontend/
    ├── backend/
    │   ├── app.py          ← this file
    │   └── requirements.txt
    └── src/
        └── pages/
            └── UploadPosture.jsx
```

## 1 — Install Python dependencies

```bash
cd Project_FYP/frontend/backend
pip install -r requirements.txt
```

> **Windows note:** If `mediapipe` fails, make sure you have Python 3.9–3.11
> (mediapipe does not yet support Python 3.12+).

## 2 — Start the backend

```bash
python app.py
```

You should see:
```
✅ Models loaded. Classes: ['qiyam', 'ruku', 'sitting', 'sujud', 'takbeer']
🚀 Salat Posture API running on http://localhost:5000
```

## 3 — Start the React frontend (separate terminal)

```bash
cd Project_FYP/frontend
npm install
npm run dev
```

Open http://localhost:5173 → Dashboard → Upload Posture.

## Endpoints

| Method | URL | Input | Returns |
|--------|-----|-------|---------|
| GET  | /health | — | `{status, classes}` |
| POST | /predict/image | `multipart/form-data` field `file` | `{posture, confidence, all_probs}` |
| POST | /predict/video | `multipart/form-data` field `file` | `{summary_posture, duration_sec, frames[]}` |
| POST | /predict/frame | JSON `{frame: "<base64 jpeg>"}` | `{posture, confidence, all_probs}` |

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `ModuleNotFoundError: mediapipe` | `pip install mediapipe` |
| `FileNotFoundError: salat_classifier.pkl` | Make sure `models/` is two levels up from `backend/` **or** edit `MODEL_DIR` in `app.py` |
| Frontend shows "Could not connect" | Make sure backend is running on port 5000 before opening the browser |
| Camera not working | Browser requires HTTPS or localhost for webcam access — always use `http://localhost` |
