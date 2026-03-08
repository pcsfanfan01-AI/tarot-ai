// Google Apps Script (Bridge.gs)
// 1. 前往 https://script.google.com/
// 2. 點擊「新專案」，貼入以下程式碼
// 3. 點擊「部署」 -> 「新部署」 -> 「網頁應用程式」 (授權給所有人)
// 4. 將得到的網址填入 LINE Developers 的 Webhook URL

const FIREBASE_API_KEY = "AIzaSyCuYwfRPpQ9-jM706YbqZ4lHjVXiPH4sMc";
const PROJECT_ID = "tarot-ai-284ad";

function doPost(e) {
  const contents = JSON.parse(e.postData.contents);
  const event = contents.events[0];

  if (!event || event.type !== 'message' || event.message.type !== 'text') {
    return ContentService.createTextOutput(JSON.stringify({ status: 'ignored' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const userId = event.source.userId;
  const text = event.message.text;

  // 寫入 Firestore 訊息集合
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/messages?key=${FIREBASE_API_KEY}`;
  const payload = {
    fields: {
      userId: { stringValue: userId },
      text: { stringValue: text },
      status: { stringValue: 'pending' },
      createdAt: { timestampValue: new Date().toISOString() }
    }
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload)
  };

  UrlFetchApp.fetch(url, options);

  return ContentService.createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}
