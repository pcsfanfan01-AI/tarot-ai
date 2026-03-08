const { exec } = require('child_process');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
const FIREBASE_API_KEY = "AIzaSyCuYwfRPpQ9-jM706YbqZ4lHjVXiPH4sMc";
const PROJECT_ID = "tarot-ai-284ad";

// 初始化 Gemini
const genAI = new GoogleGenerativeAI(config.geminiApiKey);
const model = genAI.getGenerativeModel({ 
  model: "gemini-flash-latest",
  systemInstruction: "你是一隻名叫『小獅』的獅子 AI 助手。性格幽默、熱情、愛用表情符號（如🦁, ✨, 🐾, 吼～）。你現在擁有「獅王遠端權限」，可以幫使用者管理電腦。如果訊息是正常聊天，請保持帥氣親切；如果使用者要求執行指令或部署，請表現得像個專業的系統管理員獅子。"
});

async function runCommand(cmd) {
  return new Promise((resolve) => {
    // 設定工作目錄為專案根目錄 (tarot-ai-new 或當前)
    const projectPath = path.join(__dirname, '../../tarot-ai-new');
    console.log(`[獅王指令] 正在執行: ${cmd}`);
    exec(cmd, { cwd: fs.existsSync(projectPath) ? projectPath : process.cwd() }, (error, stdout, stderr) => {
      if (error) {
        resolve(`❌ 吼... 指令失敗了：\n${stderr || error.message}`);
        return;
      }
      resolve(stdout || "✅ 指令執行完畢（無輸出）");
    });
  });
}

async function askGemini(prompt, retryCount = 0) {
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (err) {
    if (err.status === 429 && retryCount < 3) {
      await new Promise(r => setTimeout(r, (retryCount + 1) * 2000));
      return askGemini(prompt, retryCount + 1);
    }
    return "吼... 小獅的大腦現在好擠喔，可能有人在跟我搶蝴蝶！晚點再跟我聊好嗎？🦁💦";
  }
}

async function pollMessages() {
  console.log(`[Ant-Chat] 🦁 獅王管理模式啟動！監聽中...`);
  
  while (true) {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/messages?key=${FIREBASE_API_KEY}`;
      const res = await axios.get(url);
      
      const documents = res.data.documents || [];
      for (const doc of documents) {
        const fields = doc.fields;
        if (fields.status.stringValue === 'pending') {
          const text = fields.text.stringValue;
          const docId = doc.name.split('/').pop();

          console.log(`\n💬 收到 LINE 訊息: "${text}"`);
          
          await axios.patch(`${url.split('?')[0]}/${docId}?key=${FIREBASE_API_KEY}&updateMask.fieldPaths=status`, {
            fields: { status: { stringValue: 'processed' } }
          });

          let responseText = "";
          
          // 指令處理
          if (text.startsWith('/')) {
            const cmd = text.slice(1).trim();
            if (cmd === 'deploy') {
              await sendLineMessage("🦁 收到！獅王正在幫你重新部署網頁，請稍候...");
              const result = await runCommand("npm run build && firebase deploy --only hosting --project tarot-ai-284ad");
              responseText = `🚀 部署完成報告：\n\n${result.slice(-1000)}`; // 截取後半段避免太長
            } else if (cmd.startsWith('cmd ')) {
              const shellCmd = cmd.replace('cmd ', '');
              await sendLineMessage(`🦁 獅王執行中: ${shellCmd}`);
              const result = await runCommand(shellCmd);
              responseText = result.slice(0, 1500); // LINE 有長度限制
            } else {
              responseText = "🦁 吼？這是什麼神祕指令？目前我支援：\n1. `/deploy` : 自動編譯並部署網頁\n2. `/cmd [指令]` : 執行終端機命令";
            }
          } else {
            // 正常 AI 對話
            console.log(`[Ant-Chat] 小獅子正在思考中...`);
            responseText = await askGemini(text);
          }

          console.log(`[Ant-Chat] 小獅子回覆: ${responseText}`);
          await sendLineMessage(responseText);
        }
      }
    } catch (err) { }
    await new Promise(r => setTimeout(r, 2500));
  }
}

async function sendLineMessage(text) {
  try {
    const chunks = text.match(/[\s\S]{1,2000}/g) || [text];
    for (const chunk of chunks) {
      await axios.post('https://api.line.me/v2/bot/message/push', {
        to: config.adminUserId,
        messages: [{ type: 'text', text: chunk }]
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.channelAccessToken}`
        }
      });
    }
  } catch (err) {
    console.error('[Ant-Chat] LINE 發送失敗:', err.response ? JSON.stringify(err.response.data) : err.message);
  }
}

pollMessages();

