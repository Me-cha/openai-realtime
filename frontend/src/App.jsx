// App.jsx
import { useEffect, useState, useRef } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Box, Drawer, CssBaseline, Fab, keyframes } from "@mui/material";
import ChatIcon from "@mui/icons-material/Chat";
import CircularAudioVisualizer from "./components/CircularAudioVisualizerComponent";
import AudioControls from "./components/AudioControlsComponent";
import ChatHistory from "./components/ChatHistoryComponent";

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

  const peerConnection = useRef(null);
  const dataChannel = useRef(null);
  const audioContext = useRef(null);
  const userAnalyser = useRef(null);
  const responseAnalyser = useRef(null);
  const mediaStream = useRef(null);
  const animationFrame = useRef(null);
  const audioElement = useRef(null);

  const createSession = async () => {
    try {
      // const baseUrl = import.meta.env.VITE_APP_SESSION_LOCAL_BASE_URL;
      const baseUrl = import.meta.env.VITE_APP_SESSION_LOCAL_BASE_URL;
      const response = await fetch(`${baseUrl}/session?request_type=VASULI`);
      const data = await response.json();
      setEphemeralKey(data.client_secret.value);
    } catch (error) {
      console.error("Error creating session:", error);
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

  const setupAudioPlayback = (stream) => {
    if (!audioElement.current) {
      audioElement.current = new Audio();
    }

    audioElement.current.srcObject = stream;
    audioElement.current.autoplay = true;
    audioElement.current.playsInline = true;

    // Enable audio output
    if (audioElement.current.setSinkId) {
      audioElement.current.setSinkId("default").catch((error) => {
        console.warn("Error setting audio output:", error);
      });
    }

    // Ensure audio starts playing
    audioElement.current.play().catch((error) => {
      console.error("Error playing audio:", error);
    });

    // Monitor audio state
    audioElement.current.onplay = () => {
      console.log("Audio playback started");
      setChatHistory((prev) => [
        ...prev,
        {
          type: "assistant",
          text: "AI is speaking...",
          timestamp: new Date().toISOString(),
        },
      ]);
    };

    audioElement.current.onended = () => {
      console.log("Audio playback ended");
    };

    audioElement.current.onerror = (error) => {
      console.error("Audio playback error:", error);
    };
  };

  const initWebRTC = async () => {
    try {
      console.log("Initializing WebRTC connection...");

      setIsProcessing(true);

      // Check if mediaDevices is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Media devices API not available.");
      }

      // ICE server configuration
      const configuration = {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
        ],
      };

      peerConnection.current = new RTCPeerConnection(configuration);

      // Get user's audio stream with noise cancellation
      mediaStream.current = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // Set up audio visualization
      setupAudioAnalysis(mediaStream.current, true);

      // Add all audio tracks to the peer connection
      mediaStream.current.getTracks().forEach((track) => {
        peerConnection.current.addTrack(track, mediaStream.current);
      });

      // Create data channel for control messages
      dataChannel.current =
        peerConnection.current.createDataChannel("oai-events");
      dataChannel.current.onmessage = handleDataChannelMessage;

      // Handle incoming audio stream
      peerConnection.current.ontrack = (event) => {
        console.log("Received remote track:", event);
        const [remoteStream] = event.streams;

        if (remoteStream) {
          setupAudioAnalysis(remoteStream, false);
          setupAudioPlayback(remoteStream);
        }
      };

      // Create and send offer
      const offer = await peerConnection.current.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: false,
      });
      await peerConnection.current.setLocalDescription(offer);

      // Send offer to server
      const baseUrl = import.meta.env.VITE_APP_OPENAI_BASE_URL;
      const model = import.meta.env.VITE_APP_OPENAI_MODEL;

      console.log("Sending offer to server...");

      const sdpResponse = await fetch(`${baseUrl}?model=${model}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${ephemeralKey}`,
          "Content-Type": "application/sdp",
        },
        body: offer.sdp,
      });
      console.log("Response came from the server...");

      if (!sdpResponse.ok) {
        throw new Error(`SDP exchange failed: ${sdpResponse.statusText}`);
      }

      // Set remote description from answer
      const answer = { type: "answer", sdp: await sdpResponse.text() };
      await peerConnection.current.setRemoteDescription(answer);

      // Send initial message once data channel opens
      dataChannel.current.onopen = () => {
        const initialMessage = {
          type: "response.create",
          response: {
            modalities: ["text", "audio"],
            instructions: `
            #### Role
            you are Sarvesh and Agent who picked up a call from customer, Greet him and ask for his number for identification.
  
            #### Instructions
            1. Greet the customer.
            2. Ask for the customer's number.
            3. check for customer details in the system.
            4. If the customer is not found, tell him his data is not in system.
            5. If the customer is found, tell him his details.
            6. Solve the customers queries from his details.
            7. End the conversation.
  
            #### Customer's role 
            customer will be a retailer who's calling regarding his invoice and sales manager details available in the system.
  
            #### Guardrails
            
            - Use polite language.
            - use hinglish language
            - make sure to restrict information regarding to the retailer only.
            `,
          },
        };
        dataChannel.current.send(JSON.stringify(initialMessage));
      };

      setIsProcessing(false);
      console.log("WebRTC connection established");
    } catch (error) {
      console.error("Error initializing WebRTC:", error);
      setIsProcessing(false);
    }
  };

  const handleDataChannelMessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      console.log("Received message:", message);

      if (message.type === "text.created") {
        setChatHistory((prev) => [
          ...prev,
          {
            type: "assistant",
            text: message.text,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch (error) {
      console.error("Error handling data channel message:", error);
    }
  };

  const startConversation = async () => {
    if (!ephemeralKey) {
      await createSession();
    }
    console.log("Starting conversation...");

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
    if (!isMuted && mediaStream.current) {
      setIsRecording(!isRecording);

      // Enable/disable audio tracks based on recording state
      mediaStream.current.getAudioTracks().forEach((track) => {
        track.enabled = !isRecording;
      });

      if (!isRecording && dataChannel.current) {
        // Start speech
        const message = {
          type: "speech.start",
          speech: {
            modalities: ["audio"],
          },
        };
        dataChannel.current.send(JSON.stringify(message));
      } else if (isRecording && dataChannel.current) {
        // End speech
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
