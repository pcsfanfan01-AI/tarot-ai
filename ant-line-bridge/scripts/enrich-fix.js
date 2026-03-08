const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
const FIREBASE_API_KEY = "AIzaSyCuYwfRPpQ9-jM706YbqZ4lHjVXiPH4sMc";
const PROJECT_ID = "tarot-ai-284ad";

const genAI = new GoogleGenerativeAI(config.geminiApiKey);
// 使用 2.0 Flash 比較強
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

const CARD_NAMES = {
  0: "愚者", 1: "魔術師", 2: "女祭司", 3: "皇后", 4: "皇帝", 5: "教皇",
  6: "戀人", 7: "戰車", 8: "力量", 9: "隱士", 10: "命運之輪", 11: "正義",
  12: "倒吊人", 13: "死亡", 14: "節制", 15: "惡魔", 16: "高塔", 17: "星星",
  18: "月亮", 19: "太陽", 20: "審判", 21: "世界"
};

async function enrich(n) {
  const name = CARD_NAMES[n];
  console.log(`[Enrich] 正在修復 No.${n} ${name}...`);
  
  const prompt = `你是一位精通塔羅與靈數的導師。針對牌「${name}」生成深度解讀。JSON格式: {"desc": "一句話", "sub": "100字潛意識", "beh": "100字行為", "soul": "100字靈魂"}`;
  
  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(text);

    const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/archetypes/${n}?key=${FIREBASE_API_KEY}&updateMask.fieldPaths=description&updateMask.fieldPaths=subconsciousDesc&updateMask.fieldPaths=behaviorDesc&updateMask.fieldPaths=soulDesc`;
    
    await axios.patch(url, {
      fields: {
        description: { stringValue: data.desc },
        subconsciousDesc: { stringValue: data.sub },
        behaviorDesc: { stringValue: data.beh },
        soulDesc: { stringValue: data.soul }
      }
    });
    console.log(`[OK] No.${n} 同步成功`);
  } catch (e) {
    console.error(`[ERR] No.${n}:`, e.message);
  }
}

async function start() {
  // 先修復使用者看到的 9 號
  await enrich(9);
  // 慢慢修復其他的
  for(let i=0; i<=21; i++) {
    if(i === 9) continue;
    await enrich(i);
    await new Promise(r => setTimeout(r, 15000)); // 15秒一次，絕對不會 429
  }
}
start();
