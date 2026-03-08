const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
const FIREBASE_API_KEY = "AIzaSyCuYwfRPpQ9-jM706YbqZ4lHjVXiPH4sMc";
const PROJECT_ID = "tarot-ai-284ad";

const genAI = new GoogleGenerativeAI(config.geminiApiKey);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const CARD_NAMES = {
  19: "太陽 (The Sun)", 20: "審判 (Judgement)", 21: "世界 (The World)"
};

async function enrichCard(number) {
  const name = CARD_NAMES[number];
  console.log(`[Enrich] 正在補傳 ${name}...`);

  const prompt = `
    你是一位精通塔羅與靈數的導師。請針對塔羅牌「${name}」生成深度的中文解析。
    請直接回傳以下格式的 JSON：
    {
      "description": "一句話總結",
      "subconsciousDesc": "潛意識描述 (100字)",
      "behaviorDesc": "行為模式描述 (100字)",
      "soulDesc": "靈魂特質描述 (100字)",
      "destinyDesc": "命運數描述 (100字)",
      "keywords": ["A", "B", "C", "D"]
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(text);

    const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/archetypes/${number}?key=${FIREBASE_API_KEY}&updateMask.fieldPaths=description&updateMask.fieldPaths=subconsciousDesc&updateMask.fieldPaths=behaviorDesc&updateMask.fieldPaths=soulDesc&updateMask.fieldPaths=destinyDesc&updateMask.fieldPaths=keywords`;
    const payload = {
      fields: {
        description: { stringValue: data.description },
        subconsciousDesc: { stringValue: data.subconsciousDesc },
        behaviorDesc: { stringValue: data.behaviorDesc },
        soulDesc: { stringValue: data.soulDesc },
        destinyDesc: { stringValue: data.destinyDesc },
        keywords: { arrayValue: { values: data.keywords.map(k => ({ stringValue: k })) } }
      }
    };
    await axios.patch(url, payload);
    console.log(`✅ ${name} 更新成功！`);
  } catch (err) {
    console.error(`❌ ${name} 失敗:`, err.message);
  }
}

async function start() {
  for (const n of [19, 20, 21]) {
    await enrichCard(n);
    await new Promise(r => setTimeout(r, 3000));
  }
}
start();
