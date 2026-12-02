# AgentHub Market

一個以 Git 為核心（Git-based）的 **AI Agent / Plugin / Skill 市集倉庫**。透過標準化的 `manifest.json` 與 `SKILL.md` 結構、零相依 Node.js 驗證腳本、GitHub Actions CI/CD 與 GitHub Pages 靜態展示網頁，讓團隊與開源社群輕鬆收錄、驗證並分享 AI 代理技能與外掛。

## 特色

- **Git-based 單一真相來源**：每個套件獨立存放於 `plugins/<id>/`，所有變更皆經由 Pull Request 審查留痕。
- **零外部相依自動化**：驗證、索引建置與測試皆使用 Node.js 原生模組，不需安裝任何第三方套件。
- **自動驗證與部署**：PR 自動執行 Schema 與測試檢查，合併至 `main` 後自動建置 `registry/marketplace.json` 並部署 GitHub Pages。
- **即用型靜態展示頁**：`docs/` 內建支援即時搜尋、多維篩選、深淺色主題、`SKILL.md` 預覽與一鍵複製安裝指令的市集網頁。

## 快速開始

```bash
# 1. 驗證所有套件的 manifest.json 與 SKILL.md
npm run validate

# 2. 建置統一索引檔 (registry/marketplace.json 與 docs/data/marketplace.json) 並更新 README 表格
npm run build

# 3. 執行自動化測試
npm test

# 4. 本地預覽 GitHub Pages 靜態市集網頁
npm run preview
```

## 目錄結構

```text
.
├── plugins/                    # 套件原始目錄，每個套件一個資料夾
│   └── <plugin-id>/
│       ├── manifest.json       # 套件中繼資料（符合 schemas/plugin.schema.json）
│       └── SKILL.md            # 技能或外掛的完整說明與操作規範
├── registry/
│   └── marketplace.json        # 自動彙整的統一 JSON 索引（供 CLI / Agent 讀取）
├── schemas/
│   └── plugin.schema.json      # JSON Schema (Draft 2020-12) 規範
├── scripts/
│   ├── validate.mjs            # Schema 與檔案完整性驗證腳本
│   ├── build-registry.mjs      # 索引建置與 README 表格同步腳本
│   ├── test.mjs                # 單元與整合測試
│   └── preview.mjs             # 本地靜態預覽伺服器
├── docs/                       # GitHub Pages 靜態展示網頁
└── .github/                    # PR / Issue 模板與 GitHub Actions Workflows
```

## 收錄套件清單

<!-- MARKETPLACE:START -->

| 名稱 | 類型 | 分類 | 版本 | 簡介 |
| :--- | :--- | :--- | :--- | :--- |
| [Code Review Pro](./plugins/code-review-pro/SKILL.md) ★ | `Skill` | 程式開發 | `v1.4.0` | 系統化審查 Pull Request，精準偵測安全漏洞、效能瓶頸與邊界條件缺陷。 |
| [Git Commit Craft](./plugins/git-commit-craft/SKILL.md) ★ | `Workflow` | DevOps | `v1.2.1` | 根據 staged diff 自動生成符合 Conventional Commits 規範的提交訊息與發布紀錄。 |
| [SQL Query Optimizer](./plugins/sql-query-optimizer/SKILL.md) ★ | `Plugin` | 資料與 SQL | `v2.0.0` | 解析 PostgreSQL / MySQL 執行計畫，提供複合索引設計與慢查詢重寫方案。 |
| [API Doc Weaver](./plugins/api-doc-weaver/SKILL.md) | `Skill` | 文件生成 | `v1.1.0` | 從 REST / GraphQL 路由與型別定義自動編織清晰的 OpenAPI 3.1 與 Markdown 文件。 |
| [MCP GitHub Triage](./plugins/mcp-github-triage/SKILL.md) | `MCP` | 效率協作 | `v1.3.0` | 透過 Model Context Protocol 自動分類 GitHub Issues、偵測重複回報並建議標籤。 |
| [Test Coverage Guard](./plugins/test-coverage-guard/SKILL.md) | `Workflow` | 測試品質 | `v1.0.3` | 針對變更檔案自動識別未覆蓋分支，補齊高價值單元測試與邊界條件斷言。 |

<!-- MARKETPLACE:END -->

## 投稿指南

歡迎透過 Pull Request 或 GitHub Issue 提交新的 Skill、Plugin、MCP Server 或 Workflow！請參閱 [CONTRIBUTING.md](./CONTRIBUTING.md) 了解完整欄位規則與驗證流程。

## 授權條款

本專案採用 [MIT License](./LICENSE)。
