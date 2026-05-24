# CIFAR-10 Image Classifier

**BSCS 3B · ICT 120 Final Project**  
MobileNetV2 Transfer Learning · >90% Test Accuracy · Deployed on Vercel

---

## Project Structure

```
cifar10-app/
├── vercel.json                     ← Vercel build + routing config
├── api/
│   ├── index.py                    ← Python serverless function (POST /api/predict)
│   ├── requirements.txt            ← tensorflow-cpu, numpy, Pillow
│   └── best_cifar10_model.keras    ← Pre-trained MobileNetV2 model (23 MB)
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx                 ← Full responsive UI
        └── index.css
```

---

## Push to GitHub

```bash
# 1. Initialise git (inside the cifar10-app folder)
cd cifar10-app
git init
git add .
git commit -m "Initial commit — CIFAR-10 classifier"

# 2. Create a new repo on GitHub (github.com → New repository)
#    Name it: cifar10-classifier
#    Leave it empty (no README, no .gitignore)

# 3. Push
git remote add origin https://github.com/<YOUR_USERNAME>/cifar10-classifier.git
git branch -M main
git push -u origin main
```

---

## Deploy on Vercel

### Option A — Vercel Dashboard (recommended)

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Click **Import** next to your `cifar10-classifier` GitHub repo
3. Leave all settings as default — Vercel detects `vercel.json` automatically
4. Click **Deploy**
5. Done ✅ — your app is live at `https://cifar10-classifier.vercel.app`

### Option B — Vercel CLI

```bash
npm install -g vercel
cd cifar10-app
vercel --prod
```

---

## Run Locally

**Frontend** (terminal 1):
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

**Backend** (terminal 2):
```bash
pip install tensorflow-cpu numpy Pillow
cd api
python -c "
from http.server import HTTPServer
import index
HTTPServer(('', 8000), index.handler).serve_forever()
"
# → http://localhost:8000/api/predict
```

The Vite dev server automatically proxies `/api/*` to `localhost:8000`.

---

## API Reference

### `GET /api/predict`
Health check.
```json
{ "status": "ok", "model": "MobileNetV2 Transfer Learning — CIFAR-10", "classes": [...] }
```

### `POST /api/predict`
Classify an image.

**Request:** `multipart/form-data` with field `image` = image file

**Response:**
```json
{
  "predicted_class": "dog",
  "emoji": "🐶",
  "confidence": 94.31,
  "top5": [
    { "class": "dog",  "emoji": "🐶", "probability": 94.31 },
    { "class": "cat",  "emoji": "🐱", "probability":  3.12 },
    { "class": "deer", "emoji": "🦌", "probability":  1.20 },
    { "class": "horse","emoji": "🐴", "probability":  0.87 },
    { "class": "frog", "emoji": "🐸", "probability":  0.30 }
  ],
  "all": [ ...all 10 classes sorted by probability... ]
}
```

**cURL test:**
```bash
curl -X POST https://<your-app>.vercel.app/api/predict \
     -F "image=@/path/to/photo.jpg"
```

---

## Notes

| Item | Detail |
|------|--------|
| Model | MobileNetV2 Transfer Learning (ImageNet → CIFAR-10) |
| Input | Any image — resized to 32×32 internally |
| Cold start | First request ~10–20 s (TF loads); warm requests ~300 ms |
| Vercel timeout | Hobby = 10 s · Pro = 60 s (upgrade if cold start times out) |
| Model size | 23 MB — well within Vercel's 50 MB function limit |
| Colors | Primary #ffc107 · Secondary #0d6efd |
