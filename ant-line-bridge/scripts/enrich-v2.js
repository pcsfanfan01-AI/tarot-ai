const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
const FIREBASE_API_KEY = "AIzaSyCuYwfRPpQ9-jM706YbqZ4lHjVXiPH4sMc";
const PROJECT_ID = "tarot-ai-284ad";

const genAI = new GoogleGenerativeAI(config.geminiApiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

const CARD_NAMES = {
  0: "愚者 (The Fool)", 1: "魔術師 (The Magician)", 2: "女祭司 (The High Priestess)",
  3: "皇后 (The Empress)", 4: "皇帝 (The Emperor)", 5: "教皇 (The Hierophant)",
  6: "戀人 (The Lovers)", 7: "戰車 (The Chariot)", 8: "力量 (Strength)",
  9: "隱士 (The Hermit)", 10: "命運之輪 (Wheel of Fortune)", 11: "正義 (Justice)",
  12: "倒吊人 (The Hanged Man)", 13: "死亡 (Death)", 14: "節制 (Temperance)",
  15: "惡魔 (The Devil)", 16: "高塔 (The Tower)", 17: "星星 (The Star)",
  18: "月亮 (The Moon)", 19: "太陽 (The Sun)", 20: "審判 (Judgement)",
  21: "世界 (The World)"
};

async function enrichCard(number) {
  const name = CARD_NAMES[number];
  
  const prompt = `
    你是一位精通塔羅與靈數的導師。請針對塔羅牌「${name}」生成深度的中文解析。
    請直接回傳以下格式的 JSON (不要 Markdown):
    {
      "description": "一句話總結核心奧義",
      "subconsciousDesc": "潛意識描述 (約80字)",
      "behaviorDesc": "行為模式描述 (約80字)",
      "soulDesc": "靈魂特質描述 (約80字)",
      "destinyDesc": "命運數描述 (約80字)",
      "keywords": ["關鍵字1", "關鍵字2", "關鍵字3", "關鍵字4"]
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
    console.log(`[OK] ${number}: ${name} 已同步至雲端`);
  } catch (err) {
    console.error(`[FAIL] ${number}: ${name} 錯誤:`, err.message);
  }
}

async function start() {
  console.log("🦁 小獅子：開始注入靈魂解讀...");
  for (let i = 0; i <= 21; i++) {
    await enrichCard(i);
    await new Promise(r => setTimeout(r, 1000));
  }
  console.log("🦁 小獅子：全數注入完畢！吼～");
}

start();
