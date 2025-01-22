import { Box, IconButton, Button } from "@mui/material";
import MicIcon from "@mui/icons-material/Mic";
import StopIcon from "@mui/icons-material/Stop";
import MicOffIcon from "@mui/icons-material/MicOff";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PropTypes from "prop-types";

const AudioControls = ({
  isConversationStarted,
  isRecording,
  isMuted,
  onStartConversation,
  onStopConversation,
  onToggleMute,
  setIsRecording,
}) => {
  const handleRecordingToggle = () => {
    if (!isMuted) {
      setIsRecording(!isRecording);
    }
  };

  if (!isConversationStarted) {
    return (
      <Button
        variant="contained"
        color="primary"
        onClick={onStartConversation}
        startIcon={<PlayArrowIcon />}
        sx={{
          position: "absolute",
          bottom: "-60px",
          left: "50%",
          transform: "translateX(-50%)",
          borderRadius: "25px",
          padding: "10px 30px",
          boxShadow: "0 0 20px rgba(76, 175, 80, 0.3)",
        }}
      >
        Start Conversation
      </Button>
    );
  }

  return (
    <Box
      sx={{
        position: "absolute",
        bottom: "-110px",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        gap: 2,
      }}
    >
      <IconButton
        color="error"
        onClick={onStopConversation}
        sx={{
          height: "100px",
          width: "100px",
          backgroundColor: "rgba(244, 67, 54, 0.1)",
          "&:hover": {
            backgroundColor: "rgba(244, 67, 54, 0.2)",
          },
        }}
      >
        <StopIcon sx={{ fontSize: 50 }} />
      </IconButton>

      {/* <IconButton
        color="primary"
        onClick={isMuted ? onToggleMute : handleRecordingToggle}
        sx={{
          backgroundColor: isRecording
            ? "rgba(244, 67, 54, 0.1)"
            : "rgba(76, 175, 80, 0.1)",
          "&:hover": {
            backgroundColor: isRecording
              ? "rgba(244, 67, 54, 0.2)"
              : "rgba(76, 175, 80, 0.2)",
          },
        }}
      >
        {isMuted ? <MicOffIcon /> : <MicIcon />}
      </IconButton> */}
    </Box>
  );
};

export default AudioControls;

AudioControls.propTypes = {
  isConversationStarted: PropTypes.bool.isRequired,
  isRecording: PropTypes.bool.isRequired,
  isMuted: PropTypes.bool.isRequired,
  onStartConversation: PropTypes.func.isRequired,
  onStopConversation: PropTypes.func.isRequired,
  onToggleMute: PropTypes.func.isRequired,
  setIsRecording: PropTypes.func.isRequired,
};
