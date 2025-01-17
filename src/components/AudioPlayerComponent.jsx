import { useState, useRef, useEffect } from "react";
import { Button, Box } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import PropTypes from "prop-types";
import AudioVisualizer from "./AudioVisualizerComponent";

const AudioPlayer = ({ audioUrl }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioData, setAudioData] = useState(new Array(128).fill(0.5));
  const audioRef = useRef(null);
  const audioContext = useRef(null);
  const analyser = useRef(null);
  const dataArray = useRef(null);
  const animationFrame = useRef(null);

  useEffect(() => {
    if (audioUrl) {
      audioRef.current = new Audio(audioUrl);
      setupAudioContext();
    }

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [audioUrl]);

  const setupAudioContext = () => {
    audioContext.current = new AudioContext();
    analyser.current = audioContext.current.createAnalyser();
    const source = audioContext.current.createMediaElementSource(
      audioRef.current
    );

    source.connect(analyser.current);
    analyser.current.connect(audioContext.current.destination);
    analyser.current.fftSize = 256;

    dataArray.current = new Uint8Array(analyser.current.frequencyBinCount);
  };

  const updateVisualization = () => {
    analyser.current.getByteTimeDomainData(dataArray.current);
    const normalizedData = Array.from(dataArray.current).map(
      (value) => value / 128 - 1
    );
    setAudioData(normalizedData);
    animationFrame.current = requestAnimationFrame(updateVisualization);
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      cancelAnimationFrame(animationFrame.current);
      setAudioData(new Array(128).fill(0.5));
    } else {
      audioRef.current.play();
      updateVisualization();
    }
    setIsPlaying(!isPlaying);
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
      <AudioVisualizer audioData={audioData} color="#00BCD4" />
      <Button
        variant="contained"
        color="secondary"
        onClick={togglePlayback}
        startIcon={isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
        disabled={!audioUrl}
        sx={{
          boxShadow: isPlaying ? "0 0 20px rgba(0, 188, 212, 0.5)" : "none",
        }}
      >
        {isPlaying ? "Pause" : "Play"}
      </Button>
    </Box>
  );
};

export default AudioPlayer;

AudioPlayer.propTypes = {
  audioUrl: PropTypes.string,
};
