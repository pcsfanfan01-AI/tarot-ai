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
  console.log(`[Enrich] 正在為 ${name} 生成靈魂內容...`);

  const prompt = `
    你是一位精通塔羅與靈數的導師。請針對塔羅牌「${name}」生成深度的中文解析。
    請直接回傳以下格式的 JSON，不要有任何 Markdown 標記：
    {
      "description": "一句話總結這張牌的核心奧義",
      "subconsciousDesc": "這張牌作為「潛意識」時，代表內心深處怎樣的渴望與恐懼？(約 100 字)",
      "behaviorDesc": "這張牌作為「行為模式」時，在外人眼中是如何行動的？有哪些本能慣性？(約 100 字)",
      "soulDesc": "這張牌作為「靈魂特質」時，代表了怎樣的生命使命與天賦能量？(約 100 字)",
      "destinyDesc": "這張牌作為「命運數」時，一生中會遇到什麼樣的挑戰與靈魂成就？(約 100 字)",
      "keywords": ["關鍵字1", "關鍵字2", "關鍵字3", "關鍵字4"]
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(text);

    // 更新 Firestore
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
  console.log("🦁 小獅子：開始全面提升塔羅牌解讀深度！這可能需要幾分鐘... 吼～");
  // 為了穩定，我們一次跑 3 張，分批處理
  for (let i = 0; i <= 21; i++) {
    await enrichCard(i);
    // 稍微休息避免流量限制
    await new Promise(r => setTimeout(r, 2000));
  }
  console.log("🎊 全數更新完成！現在的塔羅網頁擁有完整的「靈魂深度」了！");
}

start();
