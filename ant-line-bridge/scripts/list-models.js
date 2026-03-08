const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));

async function listModels() {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${config.geminiApiKey}`;
    const res = await axios.get(url);
    console.log("Available Models:", JSON.stringify(res.data, null, 2));
  } catch (e) {
    console.error("List Models Error:", e.response ? e.response.data : e.message);
  }
}
listModels();
