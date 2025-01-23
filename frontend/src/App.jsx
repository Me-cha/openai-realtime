import { useEffect, useState, useRef } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Box, Drawer, CssBaseline, Fab, keyframes } from "@mui/material";
import ChatIcon from "@mui/icons-material/Chat";
import CircularAudioVisualizer from "./components/CircularAudioVisualizerComponent";
import AudioControls from "./components/AudioControlsComponent";
import ChatHistory from "./components/ChatHistoryComponent";
import {
  retailerDetails,
  salesManagerSchedules,
} from "./BotConfig/userDetails";

const pulseAnimation = keyframes`
  0% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.05); opacity: 1; }
  100% { transform: scale(1); opacity: 0.8; }
`;

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#4CAF50" },
    secondary: { main: "#00BCD4" },
    background: { default: "#0A0A0A", paper: "rgba(30, 30, 30, 0.8)" },
  },
});

const RETAILERS = retailerDetails;
const SALES_MANAGERS = salesManagerSchedules;
const isLocal = true;
function App() {
  const [ephemeralKey, setEphemeralKey] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isConversationStarted, setIsConversationStarted] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [audioData, setAudioData] = useState(new Array(360).fill(0));
  const [responseAudioData, setResponseAudioData] = useState(
    new Array(360).fill(0)
  );
  const [currentRetailer, setCurrentRetailer] = useState(null);
  const [connectionError, setConnectionError] = useState(null);

  const peerConnection = useRef(null);
  const dataChannel = useRef(null);
  const audioContext = useRef(null);
  const userAnalyser = useRef(null);
  const responseAnalyser = useRef(null);
  const mediaStream = useRef(null);
  const animationFrame = useRef(null);
  const audioElement = useRef(null);

  const verifyPhoneNumber = (phoneNumber) => {
    const matchedRetailer = RETAILERS.find(
      (retailer) => retailer.phone === phoneNumber
    );

    if (matchedRetailer) {
      setCurrentRetailer(matchedRetailer);
      return {
        isValid: true,
        retailerName: matchedRetailer.name,
        overdueAmount: "₹10,000",
        overdueDays: "15",
        salesManager: matchedRetailer.salesManager,
        message: `Namaste ${matchedRetailer.name} Ji. Aapki identity confirm ho gayi hai.`,
      };
    }
    return {
      isValid: false,
      message: "Maaf kijiye, aapka number humare records mein nahi mil raha.",
    };
  };

  const getSalesManagerSchedule = (managerName) => {
    return SALES_MANAGERS[managerName] || null;
  };

  const createSession = async () => {
    const baseUrl = isLocal
      ? import.meta.env.VITE_APP_SESSION_LOCAL_BASE_URL
      : import.meta.env.VITE_APP_SESSION_HOSTED_BASE_URL;
    try {
      if (!baseUrl) {
        throw new Error("Session base URL is not configured");
      }
      const response = await fetch(baseUrl);
      const data = await response.json();
      setEphemeralKey(data.client_secret.value);
      return data.client_secret.value;
    } catch (error) {
      console.error("Error creating session:", error);
      setConnectionError("Unable to create session. Please try again.");
      return null;
    }
  };

  const setupAudioAnalysis = (stream, isUserAudio = true) => {
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;

    const source = context.createMediaStreamSource(stream);
    source.connect(analyser);

    if (isUserAudio) {
      audioContext.current = context;
      userAnalyser.current = analyser;
    } else {
      responseAnalyser.current = analyser;
    }

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const updateVisualization = () => {
      analyser.getByteTimeDomainData(dataArray);
      const normalizedData = Array.from(dataArray)
        .map((value) => value / 128.0 - 1.0)
        .filter((_, i) => i % 3 === 0)
        .slice(0, 360);

      if (isUserAudio) {
        setAudioData(normalizedData);
      } else {
        setResponseAudioData(normalizedData);
      }

      animationFrame.current = requestAnimationFrame(updateVisualization);
    };

    updateVisualization();
  };

  const initWebRTC = async () => {
    try {
      setIsProcessing(true);
      setConnectionError(null);

      // Ensure session key exists
      const sessionKey = ephemeralKey || (await createSession());
      if (!sessionKey) {
        throw new Error("Could not obtain session key");
      }

      // Configure WebRTC
      const configuration = {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          {
            urls: "turn:openrelay.metered.ca:80",
            username: "openrelayproject",
            credential: "openrelayproject",
          },
        ],
      };

      // Create peer connection
      peerConnection.current = new RTCPeerConnection(configuration);

      // Get user media
      mediaStream.current = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // Setup audio analysis
      setupAudioAnalysis(mediaStream.current, true);

      // Add tracks to peer connection
      mediaStream.current.getTracks().forEach((track) => {
        peerConnection.current.addTrack(track, mediaStream.current);
      });

      // Create data channel
      dataChannel.current =
        peerConnection.current.createDataChannel("oai-events");
      dataChannel.current.onmessage = handleDataChannelMessage;

      // Handle remote tracks
      peerConnection.current.ontrack = (event) => {
        const [remoteStream] = event.streams;
        if (remoteStream) {
          setupAudioAnalysis(remoteStream, false);
        }
      };

      // Create and send offer
      const offer = await peerConnection.current.createOffer({
        offerToReceiveAudio: true,
      });
      await peerConnection.current.setLocalDescription(offer);

      // Send SDP to server
      const baseUrl = import.meta.env.VITE_APP_OPENAI_BASE_URL;
      const model = import.meta.env.VITE_APP_OPENAI_MODEL;

      const sdpResponse = await fetch(`${baseUrl}?model=${model}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sessionKey}`,
          "Content-Type": "application/sdp",
        },
        body: offer.sdp,
      });

      if (!sdpResponse.ok) {
        throw new Error(`SDP exchange failed: ${sdpResponse.statusText}`);
      }

      const answer = { type: "answer", sdp: await sdpResponse.text() };
      await peerConnection.current.setRemoteDescription(answer);

      // Send initial configuration
      dataChannel.current.onopen = () => {
        const initialMessage = {
          type: "response.create",
          response: {
            modalities: ["text", "audio"],
            temperature: 0.6,
            voice: "verse",
            instructions:
              "Respond conversationally in Hinglish, maintaining a helpful and professional tone.",
          },
        };
        dataChannel.current.send(JSON.stringify(initialMessage));
      };

      setIsProcessing(false);
      setIsConversationStarted(true);
    } catch (error) {
      console.error("WebRTC Initialization Error:", error);
      setConnectionError(error.message || "Connection failed");
      setIsProcessing(false);
    }
  };

  const handleDataChannelMessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      console.log("Received message:", message);

      switch (message.type) {
        case "text.created": {
          setChatHistory((prev) => [
            ...prev,
            {
              type: "assistant",
              text: message.text,
              timestamp: new Date().toISOString(),
            },
          ]);
          break;
        }

        default:
          console.warn("Unhandled message type:", message.type);
      }
    } catch (error) {
      console.error("Data channel message error:", error);
    }
  };

  const startConversation = async () => {
    if (!ephemeralKey) {
      await createSession();
    }
    setIsConversationStarted(true);
    await initWebRTC();
  };

  const stopConversation = () => {
    if (animationFrame.current) {
      cancelAnimationFrame(animationFrame.current);
    }
    if (mediaStream.current) {
      mediaStream.current.getTracks().forEach((track) => track.stop());
    }
    if (peerConnection.current) {
      peerConnection.current.close();
    }
    if (audioContext.current) {
      audioContext.current.close();
    }
    if (dataChannel.current) {
      dataChannel.current.close();
    }
    if (audioElement.current) {
      audioElement.current.srcObject = null;
    }

    setIsConversationStarted(false);
    setIsRecording(false);
    setAudioData(new Array(360).fill(0));
    setResponseAudioData(new Array(360).fill(0));
  };

  const handleRecordingToggle = () => {
    if (!isMuted) {
      setIsRecording(!isRecording);
      if (!isRecording && dataChannel.current) {
        const message = {
          type: "speech.start",
          speech: {
            modalities: ["audio"],
          },
        };
        dataChannel.current.send(JSON.stringify(message));
      } else if (isRecording && dataChannel.current) {
        const message = {
          type: "speech.end",
        };
        dataChannel.current.send(JSON.stringify(message));
      }
    }
  };

  const toggleMute = () => {
    if (mediaStream.current) {
      mediaStream.current.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
    }
    setIsMuted(!isMuted);
  };

  useEffect(() => {
    return () => {
      stopConversation();
    };
  }, []);

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at center, #1A1A1A 0%, #0A0A0A 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            width: "200%",
            height: "200%",
            background:
              "radial-gradient(circle at center, rgba(76, 175, 80, 0.1) 0%, transparent 50%)",
            animation: `${pulseAnimation} 4s ease-in-out infinite`,
          },
        }}
      >
        <Box
          sx={{
            position: "relative",
            width: "400px",
            height: "400px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularAudioVisualizer
            audioData={responseAudioData}
            size={400}
            color="#00BCD4"
            processing={isProcessing}
          />

          {isConversationStarted && (
            <Box
              sx={{
                position: "absolute",
                bottom: "-100px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "200px",
                height: "80px",
              }}
            >
              <CircularAudioVisualizer
                audioData={audioData}
                size={200}
                color="#4CAF50"
                mini
              />
            </Box>
          )}

          <AudioControls
            isConversationStarted={isConversationStarted}
            isRecording={isRecording}
            isMuted={isMuted}
            onStartConversation={startConversation}
            onStopConversation={stopConversation}
            onToggleMute={toggleMute}
            setIsRecording={handleRecordingToggle}
          />
        </Box>

        <Fab
          color="primary"
          aria-label="chat"
          onClick={() => setIsChatOpen(true)}
          sx={{
            position: "fixed",
            right: 20,
            bottom: 20,
            boxShadow: "0 4px 20px rgba(76, 175, 80, 0.4)",
          }}
        >
          <ChatIcon />
        </Fab>

        <Drawer
          anchor="right"
          open={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          sx={{
            "& .MuiDrawer-paper": {
              width: "320px",
              backgroundColor: "rgba(20, 20, 20, 0.95)",
              backdropFilter: "blur(20px)",
            },
          }}
        >
          <ChatHistory messages={chatHistory} />
        </Drawer>
      </Box>
    </ThemeProvider>
  );
}

export default App;
