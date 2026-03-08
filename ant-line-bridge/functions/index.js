const functions = require('firebase-functions');
const admin = require('firebase-admin');
const line = require('@line/bot-sdk');

admin.initializeApp();
const db = admin.firestore();

/**
 * 當 Firestore 的 approvals 系列有新文件時，傳送 LINE 訊息
 */
exports.onApprovalRequest = functions.firestore
  .document('approvals/{reqId}')
  .onCreate(async (snap, context) => {
    const data = snap.data();
    const reqId = context.params.reqId;

    // 從環境變數讀取設定
    const { CHANNEL_ACCESS_TOKEN, CHANNEL_SECRET, ADMIN_USER_ID } = process.env;

    if (!CHANNEL_ACCESS_TOKEN || !CHANNEL_SECRET || !ADMIN_USER_ID) {
      console.error('Missing environment variables: CHANNEL_ACCESS_TOKEN, CHANNEL_SECRET, or ADMIN_USER_ID');
      return;
    }

    const client = new line.Client({ 
      channelAccessToken: CHANNEL_ACCESS_TOKEN, 
      channelSecret: CHANNEL_SECRET 
    });

    const message = {
      type: 'template',
      altText: 'Antigravity 授權請求',
      template: {
        type: 'confirm',
        text: `【Antigravity 授權請求】\n任務：${data.task || '未知'}\n細節：${data.detail || '無'}\n\n是否核准執行？`,
        actions: [
          {
            type: 'postback',
            label: '核准',
            data: `action=approve&id=${reqId}`,
            displayText: '已核准'
          },
          {
            type: 'postback',
            label: '拒絕',
            data: `action=deny&id=${reqId}`,
            displayText: '已拒絕'
          }
        ]
      }
    };

    return client.pushMessage(ADMIN_USER_ID, message);
  });

/**
 * LINE Webhook: 接收你點擊按鈕的回傳
 */
exports.lineWebhook = functions.https.onRequest(async (req, res) => {
  const events = req.body.events;
  
  // 取得 LINE 設定
  const { CHANNEL_SECRET } = process.env;

  // 驗證簽章 (安全性)
  // 此處簡化處理，實際建議用 line.validateSignature

  for (const event of events) {
    if (event.type === 'postback') {
      const params = new URLSearchParams(event.postback.data);
      const action = params.get('action');
      const id = params.get('id');

      if (id) {
        const status = action === 'approve' ? 'approved' : 'denied';
        await db.collection('approvals').doc(id).update({
          status: status,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      }
    }
  }

  res.sendStatus(200);
});
