# Shelf Vision (React + TensorFlow.js)

Shelf Vision is a small web app that uses **TensorFlow.js** and the **COCO-SSD** pre-trained model to detect and count everyday objects (like bottles, cups, books) directly from a **webcam feed** — all running locally in your browser.

---

## ✨ Features
- Real-time object detection with bounding boxes & confidence scores  
- Runs **entirely client-side** — no backend, no paid API  
- Start / pause detection loop at any time  
- “Baseline” counter to see if items have been removed  
- Lightweight, built with React + Vite

---

## 🛠 Tech Stack
- [React](https://react.dev/) — UI framework  
- [Vite](https://vitejs.dev/) — fast dev server & bundler  
- [TensorFlow.js](https://www.tensorflow.org/js) — machine learning in the browser  
- [COCO-SSD](https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd) — object detection model  
- Plain CSS for styling

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/shelf-vision.git
cd shelf-vision
```

### 2. Install dependencies

### 3. Run the dev server
```bash
npm run dev
exit
```

---

## 📌 Roadmap
- Support custom training / fine-tuning for specific shelf products
- Configurable alerts when item count drops below threshold
- UI improvements (dark mode, better controls)
- Persist baseline across sessions

---

## ⚠️ Note
This project is for personal use / demonstration purposes only.  
I am **not accepting contributions or pull requests** at this time.

---

## 📜 License
MIT License — feel free to fork, adapt, and share for personal use.