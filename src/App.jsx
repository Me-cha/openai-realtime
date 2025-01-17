import { useState, useEffect } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Container, Box, Typography, CssBaseline, Paper } from "@mui/material";
import AudioRecorder from "./components/AudioRecorderComponent";
import AudioPlayer from "./components/AudioPlayerComponent";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#4CAF50" },
    secondary: { main: "#00BCD4" },
    background: { default: "#0A0A0A", paper: "rgba(30, 30, 30, 0.8)" },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "12px",
          textTransform: "none",
          padding: "10px 24px",
          fontSize: "1rem",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backdropFilter: "blur(10px)",
          background: "rgba(30, 30, 30, 0.8)",
        },
      },
    },
  },
});

function App() {
  const [responseAudioUrl, setResponseAudioUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  async function init() {
    try {
      // Get an ephemeral key from your server
      const tokenResponse = await fetch("http://localhost:3000/session");
      const data = await tokenResponse.json();
      const EPHEMERAL_KEY = data.client_secret.value;

      // Create a peer connection
      const pc = new RTCPeerConnection();

      // Set up remote audio playback
      const audioEl = document.createElement("audio");
      audioEl.autoplay = true;
      pc.ontrack = (e) => (audioEl.srcObject = e.streams[0]);

      // Add local audio track from the microphone
      const ms = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      pc.addTrack(ms.getTracks()[0]);

      // Create a data channel for events
      const dc = pc.createDataChannel("oai-events");
      dc.addEventListener("message", (e) => {
        console.log("Real-time event:", e.data);
      });

      // Start session with SDP
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const baseUrl = "https://api.openai.com/v1/realtime";
      const model = "gpt-4o-mini-realtime-preview-2024-12-17";
      const sdpResponse = await fetch(`${baseUrl}?model=${model}`, {
        method: "POST",
        body: offer.sdp,
        headers: {
          Authorization: `Bearer ${EPHEMERAL_KEY}`,
          "Content-Type": "application/sdp",
        },
      });

      const answer = {
        type: "answer",
        sdp: await sdpResponse.text(),
      };
      await pc.setRemoteDescription(answer);

      console.log("WebRTC connection established");
    } catch (error) {
      console.error("Error initializing WebRTC:", error);
    }
  }

  const handleRecordingComplete = async (audioBlob) => {
    try {
      setIsProcessing(true);

      // Convert the recorded audio Blob to Base64 or directly send it as FormData
      const formData = new FormData();
      formData.append("file", audioBlob, "audio.webm");

      // Send audio to the real-time API (modify endpoint as needed)
      const response = await fetch("https://api.openai.com/v1/realtime/audio", {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer YOUR_API_KEY`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to get response from the real-time API");
      }

      // Assuming the API returns a URL or Blob for the response audio
      const responseBlob = await response.blob();
      const responseAudioUrl = URL.createObjectURL(responseBlob);

      setResponseAudioUrl(responseAudioUrl);
      console.log("Response audio ready to play");
    } catch (error) {
      console.error("Error during audio processing:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    init();
  }, []);

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Container maxWidth="md">
        <Box
          sx={{
            minHeight: "100vh",
            py: 6,
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          <Typography
            variant="h3"
            component="h1"
            align="center"
            gutterBottom
            sx={{
              fontWeight: 700,
              background: "linear-gradient(45deg, #4CAF50, #00BCD4)",
              backgroundClip: "text",
              textFillColor: "transparent",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 4,
            }}
          >
            Real-Time AI Voice Assistant
          </Typography>

          <Paper
            elevation={24}
            sx={{
              p: 4,
              borderRadius: 4,
              background: "rgba(30, 30, 30, 0.8)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <Box>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{
                    color: "#4CAF50",
                    fontWeight: 600,
                    mb: 3,
                  }}
                >
                  Your Message
                </Typography>
                <AudioRecorder onRecordingComplete={handleRecordingComplete} />
              </Box>

              <Box>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{
                    color: "#00BCD4",
                    fontWeight: 600,
                    mb: 3,
                  }}
                >
                  AI Response
                  {isProcessing && " (Processing...)"}
                </Typography>
                <AudioPlayer audioUrl={responseAudioUrl} />
              </Box>
            </Box>
          </Paper>
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
