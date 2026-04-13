import { useState, useRef, useEffect, useCallback } from "react";
import { Upload, Video, Camera, CheckCircle, AlertCircle, Loader, StopCircle } from "lucide-react";

const API_BASE = "http://localhost:5000";

/* ── Posture label prettifier ─────────────────────────────────────────────── */
const prettyLabel = (raw) => {
  if (!raw) return "Unknown";
  return raw
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

/* ── Confidence colour ───────────────────────────────────────────────────── */
const confColor = (pct) => {
  if (pct >= 80) return "text-green-300";
  if (pct >= 50) return "text-yellow-300";
  return "text-red-400";
};

/* ── Tiny reusable result card ───────────────────────────────────────────── */
function ResultCard({ posture, confidence, error, allProbs }) {
  if (error && !posture)
    return (
      <div className="mt-6 flex items-center gap-3 bg-red-900/30 border border-red-600/40 p-4 rounded-xl text-red-300">
        <AlertCircle size={20} /> {error}
      </div>
    );

  if (!posture) return null;

  const sorted = allProbs
    ? Object.entries(allProbs)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
    : [];

  return (
    <div className="mt-6 bg-[#0a3d3f] border border-green-700/40 p-5 rounded-xl shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs text-green-400 uppercase tracking-widest mb-1">Detected Posture</p>
          <p className="text-2xl font-bold text-white">{prettyLabel(posture)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400 mb-1">Confidence</p>
          <p className={`text-2xl font-bold ${confColor(confidence)}`}>{confidence}%</p>
        </div>
      </div>

      {sorted.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-xs text-gray-400 uppercase tracking-widest">All Postures</p>
          {sorted.map(([label, prob]) => (
            <div key={label}>
              <div className="flex justify-between text-xs text-gray-300 mb-0.5">
                <span>{prettyLabel(label)}</span>
                <span>{(prob * 100).toFixed(1)}%</span>
              </div>
              <div className="h-1.5 bg-[#052426] rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-400 rounded-full transition-all duration-700"
                  style={{ width: `${prob * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   IMAGE TAB
══════════════════════════════════════════════════════════════════════════════ */
function ImageTab() {
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };

  const analyze = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res  = await fetch(`${API_BASE}/predict/image`, { method: "POST", body: form });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ error: "Could not connect to backend. Make sure the server is running on port 5000." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <label className="block">
        <span className="text-sm font-semibold text-gray-300 mb-2 block">Select an image of your Salah posture</span>
        <input
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="block w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-700 file:text-white hover:file:bg-green-600 cursor-pointer bg-[#0f3d3e] rounded-xl p-3"
        />
      </label>

      {preview && (
        <div className="relative">
          <img src={preview} alt="Preview" className="w-full rounded-xl shadow-lg max-h-72 object-contain bg-black/20" />
        </div>
      )}

      <button
        onClick={analyze}
        disabled={!file || loading}
        className="w-full bg-green-400 text-black font-bold py-3 rounded-xl hover:bg-green-300 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? <><Loader size={18} className="animate-spin" /> Analyzing…</> : <><CheckCircle size={18} /> Analyze Posture</>}
      </button>

      {result && <ResultCard {...result} allProbs={result.all_probs} />}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   VIDEO TAB
══════════════════════════════════════════════════════════════════════════════ */
function VideoTab() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };

  const analyze = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res  = await fetch(`${API_BASE}/predict/video`, { method: "POST", body: form });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ error: "Could not connect to backend." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <label className="block">
        <span className="text-sm font-semibold text-gray-300 mb-2 block">Select a video of your Salah</span>
        <input
          type="file"
          accept="video/*"
          onChange={handleFile}
          className="block w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-700 file:text-white hover:file:bg-green-600 cursor-pointer bg-[#0f3d3e] rounded-xl p-3"
        />
      </label>

      {preview && (
        <video src={preview} controls className="w-full rounded-xl shadow-lg max-h-60 bg-black" />
      )}

      <button
        onClick={analyze}
        disabled={!file || loading}
        className="w-full bg-green-400 text-black font-bold py-3 rounded-xl hover:bg-green-300 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading
          ? <><Loader size={18} className="animate-spin" /> Analyzing video…</>
          : <><CheckCircle size={18} /> Analyze Video</>}
      </button>

      {result?.error && !result.summary_posture && (
        <div className="mt-4 flex items-center gap-3 bg-red-900/30 border border-red-600/40 p-4 rounded-xl text-red-300">
          <AlertCircle size={20} /> {result.error}
        </div>
      )}

      {result?.summary_posture && (
        <div className="mt-4 bg-[#0a3d3f] border border-green-700/40 p-5 rounded-xl">
          <p className="text-xs text-green-400 uppercase tracking-widest mb-1">Overall Posture</p>
          <p className="text-2xl font-bold text-white mb-1">{prettyLabel(result.summary_posture)}</p>
          <p className="text-sm text-gray-400">Duration: {result.duration_sec}s · {result.frames?.length} frames analyzed</p>

          {result.frames?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-gray-400 uppercase tracking-widest mb-3">Frame-by-Frame Timeline</p>
              <div className="overflow-x-auto">
                <div className="flex gap-2 min-w-max">
                  {result.frames.map((fr, i) => (
                    <div
                      key={i}
                      title={`${fr.time_sec}s: ${prettyLabel(fr.posture)} (${fr.confidence}%)`}
                      className="flex flex-col items-center gap-1"
                    >
                      <div
                        className={`w-8 h-16 rounded-md flex items-end pb-1 justify-center text-[8px] font-bold ${
                          fr.posture ? "bg-green-600/70 text-white" : "bg-gray-700 text-gray-400"
                        }`}
                        style={{ opacity: fr.posture ? 0.5 + (fr.confidence || 0) / 200 : 0.4 }}
                      >
                        {fr.posture ? (fr.posture[0] || "?").toUpperCase() : "?"}
                      </div>
                      <span className="text-[8px] text-gray-500">{fr.time_sec}s</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Hover bars to see details. Letter = first char of detected posture.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   WEBCAM TAB
══════════════════════════════════════════════════════════════════════════════ */
function WebcamTab() {
  const videoRef    = useRef(null);
  const canvasRef   = useRef(null);
  const streamRef   = useRef(null);
  const intervalRef = useRef(null);

  const [active, setActive] = useState(false);
  const [result, setResult] = useState(null);
  const [error,  setError]  = useState(null);
  const [fps,    setFps]    = useState(0);
  const lastFrameTime       = useRef(Date.now());

  const startCamera = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setActive(true);
      startInference();
    } catch (e) {
      setError("Camera access denied or unavailable. " + e.message);
    }
  };

  const stopCamera = useCallback(() => {
    clearInterval(intervalRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setActive(false);
    setResult(null);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const captureFrame = () => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return null;
    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext("2d").drawImage(video, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.6);
  };

  const startInference = () => {
    intervalRef.current = setInterval(async () => {
      const b64 = captureFrame();
      if (!b64) return;
      try {
        const res  = await fetch(`${API_BASE}/predict/frame`, {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ frame: b64 }),
        });
        const data = await res.json();
        setResult(data);

        const now = Date.now();
        setFps(Math.round(1000 / (now - lastFrameTime.current)));
        lastFrameTime.current = now;
      } catch {
        // backend might not be running — silent fail on webcam
      }
    }, 800);
  };

  return (
    <div className="space-y-5">
      <div className="relative bg-black rounded-xl overflow-hidden" style={{ minHeight: 240 }}>
        <video
          ref={videoRef}
          muted
          playsInline
          className="w-full rounded-xl"
          style={{ display: active ? "block" : "none" }}
        />
        <canvas ref={canvasRef} className="hidden" />

        {!active && (
          <div className="flex flex-col items-center justify-center h-48 text-gray-500 gap-3">
            <Camera size={48} className="opacity-30" />
            <p className="text-sm">Camera not started</p>
          </div>
        )}

        {active && result?.posture && (
          <div className="absolute top-3 left-3 bg-black/70 backdrop-blur rounded-lg px-3 py-2">
            <p className="text-xs text-green-400 font-bold uppercase tracking-wider">
              {prettyLabel(result.posture)}
            </p>
            <p className={`text-lg font-bold ${confColor(result.confidence)}`}>
              {result.confidence}%
            </p>
          </div>
        )}

        {active && (
          <div className="absolute top-3 right-3 bg-red-600 rounded-full px-2 py-0.5 text-xs font-bold text-white flex items-center gap-1">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" /> LIVE · {fps} fps
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-red-900/30 border border-red-600/40 p-4 rounded-xl text-red-300 text-sm">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <div className="flex gap-3">
        {!active ? (
          <button
            onClick={startCamera}
            className="flex-1 bg-green-400 text-black font-bold py-3 rounded-xl hover:bg-green-300 transition flex items-center justify-center gap-2"
          >
            <Camera size={18} /> Start Camera
          </button>
        ) : (
          <button
            onClick={stopCamera}
            className="flex-1 bg-red-500 text-white font-bold py-3 rounded-xl hover:bg-red-400 transition flex items-center justify-center gap-2"
          >
            <StopCircle size={18} /> Stop Camera
          </button>
        )}
      </div>

      {active && result?.all_probs && (
        <div className="bg-[#0a3d3f] border border-green-700/40 p-4 rounded-xl">
          <p className="text-xs text-gray-400 uppercase tracking-widest mb-3">Live Posture Probabilities</p>
          <div className="space-y-2">
            {Object.entries(result.all_probs)
              .sort((a, b) => b[1] - a[1])
              .map(([label, prob]) => (
                <div key={label}>
                  <div className="flex justify-between text-xs text-gray-300 mb-0.5">
                    <span>{prettyLabel(label)}</span>
                    <span>{(prob * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 bg-[#052426] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-400 rounded-full transition-all duration-300"
                      style={{ width: `${prob * 100}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════════════════════ */
const TABS = [
  { id: "image",  label: "Image",  icon: Upload },
  { id: "video",  label: "Video",  icon: Video  },
  { id: "webcam", label: "Webcam", icon: Camera },
];

export default function UploadPosture() {
  const [tab, setTab] = useState("image");

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
        <Upload size={32} className="text-green-300" /> Salah Posture Detection
      </h1>
      <p className="text-gray-400 mb-8 text-sm">
        Upload an image, video, or use your webcam to analyze your Salah posture using AI.
      </p>

      <div className="flex gap-2 mb-6 bg-[#052426] p-1 rounded-xl w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === id
                ? "bg-green-400 text-black shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <div className="bg-[#083032] p-6 rounded-2xl shadow-xl max-w-xl">
        {tab === "image"  && <ImageTab />}
        {tab === "video"  && <VideoTab />}
        {tab === "webcam" && <WebcamTab />}
      </div>
    </div>
  );
}
