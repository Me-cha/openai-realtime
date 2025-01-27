import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { system_promt, vasuli_promt } from "./prompt/system_prompt.js";

const app = express();
app.use(cors());
dotenv.config();

// const model = "gpt-4o-mini-realtime-preview-2024-12-17";
const model = "gpt-4o-realtime-preview-2024-12-17";
// An endpoint which would work with the client code above - it returns
// the contents of a REST API request to this protected endpoint
app.get("/session", async (req, res) => {
  try {
    const { request_type } = req.query;
    const r = await fetch("https://api.openai.com/v1/realtime/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        instructions: request_type !== "VASULI" ? system_promt : vasuli_promt,
        temperature: 0.6,
        voice: "verse",
        model: model,
      }),
    });
    const data = await r.json();

    // Send back the JSON we received from the OpenAI REST API
    return res.status(200).json(data);
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => {
  try {
    console.log("server is running on port 3000");
  } catch (e) {
    console.log(e);
  }
});
