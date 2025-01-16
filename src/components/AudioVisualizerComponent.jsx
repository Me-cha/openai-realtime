import PropTypes from "prop-types";
import { useRef, useEffect } from "react";

const AudioVisualizer = ({
  audioData,
  height = 100,
  width = 600,
  color = "#4CAF50",
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!audioData || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, width, height);

    // Create gradient
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, `${color}33`);
    gradient.addColorStop(0.5, color);
    gradient.addColorStop(1, `${color}33`);

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2;

    // Draw waveform
    ctx.beginPath();
    ctx.moveTo(0, height / 2);

    const sliceWidth = width / audioData.length;
    let x = 0;

    audioData.forEach((value, i) => {
      const y = (value * height) / 2 + height / 2;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      x += sliceWidth;
    });

    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Add glow effect
    ctx.shadowBlur = 15;
    ctx.shadowColor = color;
    ctx.stroke();
  }, [audioData, height, width, color]);

  return (
    <canvas
      ref={canvasRef}
      height={height}
      width={width}
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.2)",
        borderRadius: "12px",
        backdropFilter: "blur(8px)",
      }}
    />
  );
};

export default AudioVisualizer;

AudioVisualizer.propTypes = {
  audioData: PropTypes.arrayOf(PropTypes.number),
  height: PropTypes.number,
  width: PropTypes.number,
  color: PropTypes.string,
};
