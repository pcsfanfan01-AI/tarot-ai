const admin = require('firebase-admin');

admin.initializeApp({
  projectId: 'tarot-ai-284ad'
});

const db = admin.firestore();

const [token, secret, userId] = process.argv.slice(2);

if (!token || !secret || !userId) {
  console.log('Usage: node setup-config.js <ChannelAccessToken> <ChannelSecret> <YourUserId>');
  process.exit(1);
}

async function setup() {
  await db.collection('config').doc('line').set({
    channelAccessToken: token,
    channelSecret: secret,
    adminUserId: userId
  });
  console.log('✅ LINE 配置已寫入 Firestore (config/line)');
}

setup().catch(console.error);
