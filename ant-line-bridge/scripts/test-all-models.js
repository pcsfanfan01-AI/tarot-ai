const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
const genAI = new GoogleGenerativeAI(config.geminiApiKey);

const modelsToTry = [
  "gemini-1.5-flash",
  "gemini-1.5-pro",
  "gemini-2.0-flash-exp",
  "gemini-pro"
];

async function testAll() {
  for (const modelName of modelsToTry) {
    console.log(`Testing ${modelName}...`);
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("Hi");
      console.log(`✅ Success with ${modelName}:`, await result.response.text());
      return;
    } catch (e) {
      console.error(`❌ Failed with ${modelName}:`, e.message);
    }
  }
}
testAll();
