import { useState, useRef } from "react";
import { Button, Box } from "@mui/material";
import MicIcon from "@mui/icons-material/Mic";
import StopIcon from "@mui/icons-material/Stop";
import PropTypes from "prop-types";
import AudioVisualizer from "./AudioVisualizerComponent";

const AudioRecorder = ({ onRecordingComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioData, setAudioData] = useState(new Array(128).fill(0.5));
  const mediaRecorder = useRef(null);
  const audioContext = useRef(null);
  const analyser = useRef(null);
  const dataArray = useRef(null);
  const animationFrame = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      mediaRecorder.current = new MediaRecorder(stream);
      audioContext.current = new AudioContext();
      analyser.current = audioContext.current.createAnalyser();
      const source = audioContext.current.createMediaStreamSource(stream);

      source.connect(analyser.current);
      analyser.current.fftSize = 256;

      dataArray.current = new Uint8Array(analyser.current.frequencyBinCount);

      const updateVisualization = () => {
        analyser.current.getByteTimeDomainData(dataArray.current);
        const normalizedData = Array.from(dataArray.current).map(
          (value) => value / 128 - 1
        );
        setAudioData(normalizedData);
        animationFrame.current = requestAnimationFrame(updateVisualization);
      };

      const chunks = [];
      mediaRecorder.current.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        onRecordingComplete(blob);
      };

      mediaRecorder.current.start();
      setIsRecording(true);
      updateVisualization();
    } catch (err) {
      console.error("Error accessing microphone:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      mediaRecorder.current.stream.getTracks().forEach((track) => track.stop());
      cancelAnimationFrame(animationFrame.current);
      setIsRecording(false);
      setAudioData(new Array(128).fill(0.5));
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
      }}
    >
      <AudioVisualizer audioData={audioData} color="#4CAF50" />
      <Button
        variant="contained"
        color={isRecording ? "error" : "primary"}
        onClick={isRecording ? stopRecording : startRecording}
        startIcon={isRecording ? <StopIcon /> : <MicIcon />}
        sx={{
          boxShadow: isRecording
            ? "0 0 20px rgba(244, 67, 54, 0.5)"
            : "0 0 20px rgba(76, 175, 80, 0.3)",
        }}
      >
        {isRecording ? "Stop Recording" : "Start Recording"}
      </Button>
    </Box>
  );
};

export default AudioRecorder;

AudioRecorder.propTypes = {
  onRecordingComplete: PropTypes.func.isRequired,
};
