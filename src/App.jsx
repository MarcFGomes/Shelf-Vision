// Import React and hooks for component logic
import React, { useRef, useEffect, useState } from 'react';
// Import TensorFlow.js for running ML in the browser
import * as tf from '@tensorflow/tfjs';
// Import the pre-trained COCO-SSD model for object detection
import * as cocoSsd from '@tensorflow-models/coco-ssd';
// Import CSS for styling
import './App.css';

function App() {
  // References to DOM elements
  const videoRef = useRef(null);  // <video> element to show webcam
  const canvasRef = useRef(null); // <canvas> element for drawing boxes
  const modelRef = useRef(null);  // Holds the loaded ML model

  // React state
  const [isDetecting, setIsDetecting] = useState(false); // Toggle detection loop
  const [targetClass, setTargetClass] = useState('bottle'); // Object class to detect
  const [currentCount, setCurrentCount] = useState(0);     // Current number of detected objects
  const [baseline, setBaseline] = useState(null);          // Baseline for full shelf
  const [status, setStatus] = useState('loading model...'); // Status message for UI

  // Load model and initialize webcam once when component mounts
  useEffect(() => {
    let mounted = true; // Flag to prevent state updates if unmounted

    async function setup() {
      try {
        await tf.setBackend('webgl'); // Use GPU for faster processing if available
        await tf.ready();             // Wait until TF.js is fully initialized

        // Load the COCO-SSD model
        const model = await cocoSsd.load();
        if (!mounted) return;         // Stop if component unmounted
        modelRef.current = model;     // Store model reference
        setStatus('model loaded');    // Update status in UI

        // Access webcam
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }, // Prefer back camera on phones
            audio: false
          });
          videoRef.current.srcObject = stream; // Set video source
          await videoRef.current.play();       // Play webcam feed
        } else {
          setStatus('no webcam available');
        }
      } catch (err) {
        console.error(err);
        setStatus('error loading model or camera: ' + err.message);
      }
    }

    setup();

    // Cleanup function: stop webcam on unmount
    return () => {
      mounted = false;
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  // Detection loop: runs continuously with requestAnimationFrame
  useEffect(() => {
    let stopped = false;
    let rafId = null;

    async function detectLoop() {
      if (stopped) return; // Stop loop if flagged
      const model = modelRef.current;
      const video = videoRef.current;
      const canvas = canvasRef.current;

      // Wait until video and model are ready
      if (!model || !video || video.readyState !== 4) {
        rafId = requestAnimationFrame(detectLoop);
        return;
      }

      if (isDetecting) {
        // Run object detection on the current video frame
        const predictions = await model.detect(video);

        // Setup canvas
        const ctx = canvas.getContext('2d');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let count = 0; // Counter for target objects
        predictions.forEach(p => {
          // Filter by target class and confidence threshold
          if (p.class === targetClass && p.score > 0.4) {
            count++;

            // Draw bounding box
            const [x, y, w, h] = p.bbox;
            ctx.lineWidth = 2;
            ctx.strokeStyle = 'lime';
            ctx.strokeRect(x, y, w, h);

            // Draw label with class name and confidence
            ctx.fillStyle = 'lime';
            ctx.font = '16px sans-serif';
            ctx.fillText(
              `${p.class} ${Math.round(p.score * 100)}%`,
              x,
              y > 10 ? y - 6 : 10
            );
          }
        });

        // Update state with current count
        setCurrentCount(count);
      }

      // Loop
      rafId = requestAnimationFrame(detectLoop);
    }

    rafId = requestAnimationFrame(detectLoop);

    // Cleanup on unmount or dependency change
    return () => {
      stopped = true;
      cancelAnimationFrame(rafId);
    };
  }, [isDetecting, targetClass]);

  // Function to set baseline count
  function handleSetBaseline() {
    setBaseline(currentCount);
  }

  // Render JSX
  return (
    <div className="App">
      <h1>Shelf Vision — detect: "{targetClass}"</h1>

      <div className="video-wrapper">
        {/* Video element for webcam */}
        <video ref={videoRef} className="video" playsInline muted />
        {/* Canvas overlay for bounding boxes */}
        <canvas ref={canvasRef} className="overlay" />
      </div>

      {/* Controls */}
      <div className="controls">
        <label>
          Target:
          <select
            value={targetClass}
            onChange={e => setTargetClass(e.target.value)}
          >
            <option>bottle</option>
            <option>cup</option>
            <option>chair</option>
            <option>person</option>
            <option>book</option>
          </select>
        </label>

        <button onClick={() => setIsDetecting(d => !d)}>
          {isDetecting ? 'Pause' : 'Start'}
        </button>
        <button onClick={handleSetBaseline}>Set Baseline</button>
      </div>

      {/* Status and counts */}
      <div className="status">
        <p>Status: {status}</p>
        <p>Current count ({targetClass}): {currentCount}</p>
        <p>Baseline: {baseline === null ? 'not set' : baseline}</p>
        {baseline !== null && currentCount < baseline && (
          <p style={{ color: 'red' }}>
            Items removed: {baseline - currentCount}
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
