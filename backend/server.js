require("dotenv").config();
const express = require("express");
const cors = require("cors");
const AWS = require("aws-sdk");

AWS.config.update({ region: "us-east-1" });

const { handler } = require("../backend-lambda/index");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", async (req, res) => {
  console.log(`🔍 ${req.method} ${req.path}`, {
    headers: req.headers.authorization ? "Bearer ***" : "No auth",
    body: req.body,
  });

  const event = {
    httpMethod: req.method,
    path: req.path,
    headers: req.headers,
    body: req.body ? JSON.stringify(req.body) : null,
  };

  try {
    const result = await handler(event);
    console.log(
      `✅ Response ${result.statusCode}:`,
      JSON.parse(result.body || "{}")
    );

    res.status(result.statusCode);
    if (result.headers) {
      Object.keys(result.headers).forEach((key) => {
        res.set(key, result.headers[key]);
      });
    }
    res.send(result.body);
  } catch (error) {
    console.error("❌ API Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
  console.log(`📡 API endpoints: http://localhost:${PORT}/api/*`);
});
