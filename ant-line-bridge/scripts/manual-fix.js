const axios = require('axios');
const FIREBASE_API_KEY = "AIzaSyCuYwfRPpQ9-jM706YbqZ4lHjVXiPH4sMc";
const PROJECT_ID = "tarot-ai-284ad";

async function manualFix() {
  const n = 9;
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/archetypes/${n}?key=${FIREBASE_API_KEY}&updateMask.fieldPaths=description&updateMask.fieldPaths=subconsciousDesc&updateMask.fieldPaths=behaviorDesc&updateMask.fieldPaths=soulDesc`;
  
  const data = {
    fields: {
      description: { stringValue: "隱者代表著內省、孤獨以及對內在真理的追求。" },
      subconsciousDesc: { stringValue: "在潛意識中，你渴望遠離世俗的喧囂，尋找靈魂深處的寧靜。你對真理有一種執著，即使這意味著要獨自一人前行。" },
      behaviorDesc: { stringValue: "在外人看來，你顯得沉靜且深不可測。你傾向於在行動前深思熟慮，不喜歡隨波逐流，對細節有著驚人的洞察力。" },
      soulDesc: { stringValue: "你的靈魂使命是成為他人的明燈。透過自我修行的智慧，你能在黑暗中指引方向，帶領他人找到內心的平靜。" }
    }
  };

  try {
    await axios.patch(url, data);
    console.log("✅ 9號牌手動修復成功！");
  } catch (e) {
    console.error("❌ 失敗:", e.message);
  }
}
manualFix();
