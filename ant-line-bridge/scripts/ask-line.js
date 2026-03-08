const axios = require('axios');
const fs = require('fs');
const path = require('path');

const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));

// Firebase Config (from tarot-ai-new/src/lib/firebase.ts)
const FIREBASE_API_KEY = "AIzaSyCuYwfRPpQ9-jM706YbqZ4lHjVXiPH4sMc";
const PROJECT_ID = "tarot-ai-284ad";

const task = process.argv[2] || '未具名任務';
const detail = process.argv[3] || '無額外說明';

async function main() {
  console.log(`[Ant-Line] 正在啟動 0 元免綁卡授權流程...`);

  // 1. 透過 REST API 建立 Firestore 文件 (不需要登入，只需 API Key)
  console.log(`[Ant-Line] 正在建立授權請求...`);
  let docId;
  try {
    const res = await axios.post(
      `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/approvals?key=${FIREBASE_API_KEY}`,
      {
        fields: {
          task: { stringValue: task },
          detail: { stringValue: detail },
          status: { stringValue: 'pending' },
          createdAt: { timestampValue: new Date().toISOString() }
        }
      }
    );
    // 回傳路徑範例: "projects/tarot-ai-284ad/databases/(default)/documents/approvals/abc12345"
    docId = res.data.name.split('/').pop();
  } catch (err) {
    console.error('[Ant-Line] Firestore 建立失敗:', err.response ? JSON.stringify(err.response.data) : err.message);
    process.exit(1);
  }

  const approveUrl = `https://${PROJECT_ID}.web.app/approve.html?id=${docId}`;

  // 2. 發送 LINE 訊息
  console.log(`[Ant-Line] 正在傳送 LINE 訊息...`);
  try {
    await axios.post('https://api.line.me/v2/bot/message/push', {
      to: config.adminUserId,
      messages: [{
        type: 'template',
        altText: 'Ant-Line 授權請求',
        template: {
          type: 'buttons',
          thumbnailImageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=500&auto=format&fit=crop',
          title: 'Antigravity 授權請求',
          text: `任務：${task}\n請點擊下方按鈕進行核准`,
          actions: [{ type: 'uri', label: '進入授權頁面', uri: approveUrl }]
        }
      }]
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.channelAccessToken}`
      }
    });
  } catch (err) {
    console.error('[Ant-Line] LINE 訊息傳送失敗:', err.response ? JSON.stringify(err.response.data) : err.message);
    process.exit(1);
  }

  console.log(`\n[Ant-Line] --------------------------------------------`);
  console.log(`[Ant-Line] 請求已成功送出！`);
  console.log(`[Ant-Line] 請求 ID: ${docId}`);
  console.log(`[Ant-Line] 授權網面: ${approveUrl}`);
  console.log(`[Ant-Line] 正在等待您的 LINE 核准... (請勿關閉視窗)`);
  console.log(`[Ant-Line] --------------------------------------------\n`);

  // 3. 輪詢 Firestore 狀態 (REST API GET)
  while (true) {
    try {
      const res = await axios.get(
        `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/approvals/${docId}?key=${FIREBASE_API_KEY}`
      );
      const status = res.data.fields.status.stringValue;

      if (status === 'approved') {
        console.log(`\n✅ 授權通過！ (由 LINE 核准)`);
        process.exit(0);
      } else if (status === 'denied') {
        console.log(`\n❌ 授權遭拒絕。任務中止。`);
        process.exit(1);
      }
    } catch (err) {
      // 忽略暫時錯誤
    }
    await new Promise(r => setTimeout(r, 3000));
  }
}

main();
