import dotenv from "dotenv";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
dotenv.config();

const model = "gpt-4o-mini-realtime-preview-2024-12-17";
// const model = "gpt-4o-realtime-preview-2024-12-17";
// An endpoint which would work with the client code above - it returns
// the contents of a REST API request to this protected endpoint
app.get("/session", async (req, res) => {
  const r = await fetch("https://api.openai.com/v1/realtime/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model,
      voice: "verse",
    }),
  });
  const data = await r.json();

  // Send back the JSON we received from the OpenAI REST API
  return res.status(200).json(data);
});

app.listen(3000, () => {
  try {
    console.log("server is running on port 3000");
  } catch (e) {
    console.log(e);
  }
});
