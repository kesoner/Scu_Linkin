# 東吳 LinkIn

經東吳大學身分驗證的校友與學生社群平台：在同一個網站找活動、獎學金、實習與徵才資訊，並由 LINE 官方帳號提醒重要截止日。

目前是 MVP 階段。`docs/index.html` 是靜態展示版，由 GitHub Actions 發布到 GitHub Pages。

## 功能

- **機會中心**：活動、獎學金、實習與徵才，支援搜尋與篩選
- **校友社群**：交流、活動、徵才三類貼文，可匿名發文
- **管理後台**：建立、編輯、發布與下架機會資訊，並保留操作紀錄
- **LINE 整合**：Webhook 以 HMAC 驗證來源，作為通知與導流入口

## 技術架構

| 層級 | 使用技術 |
| --- | --- |
| 網站與 API | Next.js（App Router、Route Handlers）、TypeScript、Tailwind CSS |
| 資料庫 | SQLite（`node:sqlite`），存放於 `data/` |
| 部署 | Docker Compose + Caddy（自動 HTTPS） |
| 通知 | LINE Messaging API |

## 本機開發

```bash
cd web
cp ../.env.example .env.local   # 填入管理員密碼與驗證密鑰
npm install
npm run dev
```

開啟 http://localhost:3000 。

## 部署

請見 [DEPLOY.md](DEPLOY.md)；LINE 設定請見 [LINE_SETUP.md](LINE_SETUP.md)。

## 規劃文件

| 文件 | 內容 |
| --- | --- |
| [PLAN.md](PLAN.md) | 開發計畫與產品範圍 |
| [MVP_DEFINITION.md](MVP_DEFINITION.md) | MVP 範圍與驗收基線 |
| [TECHNICAL_BASELINE.md](TECHNICAL_BASELINE.md) | 技術選擇與環境規則 |
| [PHASE_0_RESEARCH.md](PHASE_0_RESEARCH.md) | 前期研究 |
| [GOVERNANCE_PRIVACY_DRAFT.md](GOVERNANCE_PRIVACY_DRAFT.md) | 治理與隱私草案 |
| [DESIGN_TECH_DIAGRAMS.md](DESIGN_TECH_DIAGRAMS.md) | 設計與技術圖 |
| [LOW_FIDELITY_WIREFRAMES.md](LOW_FIDELITY_WIREFRAMES.md) | 低保真線框 |
| [CHECKLIST.md](CHECKLIST.md)、[EVENT_CHECK.md](EVENT_CHECK.md) | 檢查清單 |
