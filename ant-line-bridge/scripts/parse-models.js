const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../models_list.json');
const content = fs.readFileSync(filePath, 'utf16le');
// 去掉 "Available Models: " 前綴
const jsonStr = content.split('Available Models: ')[1];
try {
  const data = JSON.parse(jsonStr);
  console.log("Found Models:");
  data.models.forEach(m => console.log(`- ${m.name}`));
} catch (e) {
  console.log("Raw Content (first 100 chars):", content.substring(0, 100));
  console.error("Parse Error:", e.message);
}
