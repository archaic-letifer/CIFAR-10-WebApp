"""
CIFAR-10 Image Classifier — Vercel Python Serverless Function
POST /api/predict  →  multipart/form-data { image: <file> }
GET  /api/predict  →  health check JSON
"""

import os
import io
import json
import logging
import numpy as np
from http.server import BaseHTTPRequestHandler

logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)

CLASS_NAMES = [
    "airplane", "automobile", "bird", "cat", "deer",
    "dog", "frog", "horse", "ship", "truck"
]
CLASS_EMOJIS = {
    "airplane": "✈️", "automobile": "🚗", "bird": "🐦",
    "cat": "🐱", "deer": "🦌", "dog": "🐶",
    "frog": "🐸", "horse": "🐴", "ship": "🚢", "truck": "🚛"
}

MODEL_PATH = os.path.join(os.path.dirname(__file__), "best_cifar10_model.keras")

# ── Lazy model cache (reused across warm invocations) ─────────────────────────
_model = None

def get_model():
    global _model
    if _model is None:
        os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
        import tensorflow as tf
        log.info("Loading model from %s …", MODEL_PATH)
        _model = tf.keras.models.load_model(MODEL_PATH)
        log.info("Model ready. Input: %s  Output: %s",
                 _model.input_shape, _model.output_shape)
    return _model


def preprocess(image_bytes: bytes) -> "np.ndarray":
    """Open any image, resize to 32×32, normalise to [0,1], add batch dim."""
    from PIL import Image
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize((32, 32), Image.LANCZOS)
    arr = np.array(img, dtype="float32") / 255.0  # (32,32,3)
    return np.expand_dims(arr, 0)                  # (1,32,32,3)


def run_predict(image_bytes: bytes) -> dict:
    model = get_model()
    x     = preprocess(image_bytes)
    probs = model.predict(x, verbose=0)[0]          # (10,)
    idx   = int(np.argmax(probs))

    ranked = sorted(
        [{"class": CLASS_NAMES[i],
          "emoji": CLASS_EMOJIS[CLASS_NAMES[i]],
          "probability": round(float(probs[i]) * 100, 2)}
         for i in range(10)],
        key=lambda d: d["probability"], reverse=True
    )
    return {
        "predicted_class": CLASS_NAMES[idx],
        "emoji":           CLASS_EMOJIS[CLASS_NAMES[idx]],
        "confidence":      round(float(probs[idx]) * 100, 2),
        "top5":            ranked[:5],
        "all":             ranked,
    }


# ── Minimal multipart parser (no framework dependency) ────────────────────────
def _parse_multipart(body: bytes, content_type: str) -> dict:
    boundary = None
    for part in content_type.split(";"):
        p = part.strip()
        if p.startswith("boundary="):
            boundary = p[len("boundary="):].strip().encode()
    if not boundary:
        raise ValueError("No boundary in Content-Type")

    fields = {}
    for seg in body.split(b"--" + boundary)[1:]:
        if seg.strip() in (b"", b"--", b"--\r\n"):
            continue
        if b"\r\n\r\n" not in seg:
            continue
        headers_raw, _, data = seg.partition(b"\r\n\r\n")
        data = data.rstrip(b"\r\n")
        name = None
        for line in headers_raw.decode(errors="replace").splitlines():
            if "Content-Disposition" in line and "name=" in line:
                for token in line.split(";"):
                    t = token.strip()
                    if t.startswith("name="):
                        name = t[5:].strip().strip('"')
        if name:
            fields[name] = data
    return fields


# ── Vercel BaseHTTPRequestHandler ─────────────────────────────────────────────
class handler(BaseHTTPRequestHandler):

    def _json(self, status: int, payload: dict):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        self._json(200, {
            "status":  "ok",
            "model":   "MobileNetV2 Transfer Learning — CIFAR-10",
            "classes": CLASS_NAMES,
            "usage":   "POST /api/predict  with multipart/form-data { image: <file> }"
        })

    def do_POST(self):
        try:
            length       = int(self.headers.get("Content-Length", 0))
            body         = self.rfile.read(length)
            content_type = self.headers.get("Content-Type", "")

            if "multipart/form-data" not in content_type:
                self._json(400, {"error": "Expected multipart/form-data"}); return

            fields = _parse_multipart(body, content_type)
            if "image" not in fields or not fields["image"]:
                self._json(400, {"error": "No image field in request"}); return

            result = run_predict(fields["image"])
            self._json(200, result)

        except Exception as exc:
            log.exception("Prediction failed")
            self._json(500, {"error": str(exc)})
