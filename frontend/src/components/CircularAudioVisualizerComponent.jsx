import PropTypes from "prop-types";
import { useRef, useEffect } from "react";

const CircularAudioVisualizer = ({
  audioData,
  size = 400,
  color = "#4CAF50",
  processing = false,
  mini = false,
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const center = size / 2;

    ctx.clearRect(0, 0, size, size);

    // Add subtle background glow
    const bgGradient = ctx.createRadialGradient(
      center,
      center,
      0,
      center,
      center,
      size * 0.4
    );
    bgGradient.addColorStop(0, `${color}11`);
    bgGradient.addColorStop(1, "transparent");
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, size, size);

    // Draw base circles
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(center, center, size * (0.35 - i * 0.02), 0, Math.PI * 2);
      ctx.strokeStyle = `${color}${22 - i * 8}`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw audio visualization
    const radius = size * 0.35;
    const angleStep = (Math.PI * 2) / audioData.length;

    // Draw connecting lines
    ctx.beginPath();
    audioData.forEach((value, i) => {
      const angle = angleStep * i;
      const amplitude = mini ? value * 20 : value * 50;

      const x1 = center + (radius - amplitude) * Math.cos(angle);
      const y1 = center + (radius - amplitude) * Math.sin(angle);
      const x2 = center + (radius + amplitude) * Math.cos(angle);
      const y2 = center + (radius + amplitude) * Math.sin(angle);

      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    });

    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, `${color}44`);
    gradient.addColorStop(0.5, color);
    gradient.addColorStop(1, `${color}44`);

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Enhanced glow effect
    ctx.shadowBlur = 20;
    ctx.shadowColor = color;
    ctx.stroke();

    // Processing animation
    if (processing) {
      const time = Date.now() * 0.001;
      ctx.beginPath();
      ctx.arc(center, center, size * 0.35, 0, Math.PI * 2);
      ctx.strokeStyle = `${color}88`;
      ctx.lineWidth = 4 + Math.sin(time * 4) * 2;
      ctx.stroke();
    }
  }, [audioData, size, color, processing, mini]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        transition: "all 0.3s ease-in-out",
      }}
    />
  );
};

export default CircularAudioVisualizer;

CircularAudioVisualizer.propTypes = {
  audioData: PropTypes.arrayOf(PropTypes.number).isRequired,
  size: PropTypes.number,
  color: PropTypes.string,
  processing: PropTypes.bool,
  mini: PropTypes.bool,
};
