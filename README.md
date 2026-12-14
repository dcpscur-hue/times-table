# 十十乘法練習站

大橋國小二年級的十十乘法（1–10 × 1–10）練習網站。

網址：https://dcpscur-hue.github.io/times-table/

## 架構

- **這個 repo（GitHub Pages）**：所有畫面、出題、計時、小遊戲。不含任何學生資料。
- **Google Apps Script ＋ 試算表**：學生名單、導師帳號、作答紀錄。網頁用 `assets/config.js` 裡的網址呼叫它。

## 檔案

| 檔案 | 內容 |
|---|---|
| `index.html` | 首頁、十十乘法表 |
| `student.html?mode=practice` | 練習站 |
| `student.html?mode=challenge` | 挑戰站 |
| `teacher.html` | 導師後台、名單管理 |
| `games/balloon/` | 乘法氣球大挑戰（不用登入） |
| `games/mole/` | 乘法打地鼠（不用登入） |
| `assets/config.js` | Apps Script 網頁應用程式網址 |
| `assets/common.js` | 共用工具、呼叫後端 |
| `assets/style.css` | 共用樣式 |

## 注意

- 這個 repo 是公開的。名單、密碼、Apps Script 後端程式不要放進來。
- Apps Script 改版後，用「部署 → 管理部署作業 → 編輯 → 新版本」，網址不會變。
