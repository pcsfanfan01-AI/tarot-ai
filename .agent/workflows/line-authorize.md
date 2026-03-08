---
description: 如何使用 LINE 橋接器向使用者要求遠程授權
---
### 使用場景
- 使用者人不在電腦前
- 需要執行高風險指令（如 `rm -rf`, `firebase deploy`）
- 需要長時間等待的回饋

### 執行步驟
1. 進入目錄 `d:\hwhor\AI-build\ant-line-bridge`。
2. 執行指令：`node scripts/ask-line.js "任務名稱" "任務詳情快照"`。
3. 此指令會懸掛（hang）在終端機，直到使用者在 LINE 點擊「核准」或「拒絕」。
4. 檢查退出代碼：
   - 若為 `0`：繼續執行後續任務。
   - 若為 `1`：立即停止任務並回報「使用者已拒絕授權」。

### 注意事項
- 需確保 Firebase 功能已部署且 Firestore 中的 `config/line` 已正確設定。
- 若偵測到使用者長時間未核准（例如 5 分鐘），可主動取消並在 LINE 留言「授權超時」。
