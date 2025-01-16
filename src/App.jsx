import { useState } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Container, Box, Typography, CssBaseline, Paper } from "@mui/material";
import axios from "axios";
import AudioRecorder from "./components/AudioRecorder";
import AudioPlayer from "./components/AudioPlayer";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#4CAF50",
    },
    secondary: {
      main: "#00BCD4",
    },
    background: {
      default: "#0A0A0A",
      paper: "rgba(30, 30, 30, 0.8)",
    },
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

  const handleRecordingComplete = async (audioBlob) => {
    try {
      setIsProcessing(true);
      const formData = new FormData();
      formData.append("audio", audioBlob);

      const response = await axios.post("YOUR_API_ENDPOINT", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setResponseAudioUrl(response.data.audioUrl);
    } catch (error) {
      console.error("Error sending audio to server:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at center, #1A1A1A 0%, #0A0A0A 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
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
              AI Voice Assistant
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
                  <AudioRecorder
                    onRecordingComplete={handleRecordingComplete}
                  />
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
      </Box>
    </ThemeProvider>
  );
}

export default App;
