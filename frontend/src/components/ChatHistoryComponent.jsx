import { Box, Typography, Divider } from "@mui/material";
import PropTypes from "prop-types";

const ChatHistory = ({ messages }) => {
  return (
    <Box sx={{ p: 2, height: "100%", overflowY: "auto" }}>
      <Typography
        variant="h6"
        sx={{
          mb: 2,
          color: "#fff",
          textAlign: "center",
          fontWeight: 600,
          letterSpacing: "0.05em",
          textShadow: "0 0 10px rgba(255, 255, 255, 0.3)",
        }}
      >
        Chat History
      </Typography>
      <Divider
        sx={{
          mb: 2,
          "&.MuiDivider-root": {
            borderColor: "rgba(255, 255, 255, 0.1)",
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.2)",
          },
        }}
      />

      {messages.map((message, index) => (
        <Box
          key={index}
          sx={{
            mb: 2,
            p: 2,
            borderRadius: 2,
            backgroundColor:
              message.type === "user"
                ? "rgba(76, 175, 80, 0.1)"
                : "rgba(0, 188, 212, 0.1)",
            borderLeft: `3px solid ${
              message.type === "user" ? "#4CAF50" : "#00BCD4"
            }`,
            transition: "all 0.3s ease-in-out",
            "&:hover": {
              transform: "translateX(5px)",
              backgroundColor:
                message.type === "user"
                  ? "rgba(76, 175, 80, 0.15)"
                  : "rgba(0, 188, 212, 0.15)",
            },
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: message.type === "user" ? "#4CAF50" : "#00BCD4",
              display: "block",
              mb: 1,
              fontWeight: 500,
              textShadow: `0 0 10px ${
                message.type === "user" ? "#4CAF5044" : "#00BCD444"
              }`,
            }}
          >
            {message.type === "user" ? "You" : "AI Assistant"} •{" "}
            {new Date(message.timestamp).toLocaleTimeString()}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: "#fff",
              lineHeight: 1.6,
            }}
          >
            {message.text}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};

export default ChatHistory;

ChatHistory.propTypes = {
  messages: PropTypes.arrayOf(
    PropTypes.shape({
      type: PropTypes.oneOf(["user", "assistant"]),
      text: PropTypes.string,
      timestamp: PropTypes.string,
    })
  ).isRequired,
};
