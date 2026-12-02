# 投稿指南（Contributing）

感謝你為 **AgentHub Market** 貢獻新的 Skill、Plugin、MCP Server 或 Workflow！本市集採用 **Git-based** 管理方式，所有套件皆透過 Pull Request（或 Issue 提案）收錄並由 CI 自動驗證。

## 透過 Pull Request 投稿步驟

### 1. 建立套件資料夾

在 `plugins/` 底下建立一個以 `kebab-case` 命名的資料夾，例如：

```text
plugins/my-awesome-skill/
├── manifest.json
└── SKILL.md
```

> 資料夾名稱必須與 `manifest.json` 內的 `id` 完全一致。

### 2. 撰寫 `manifest.json`

請依照 [schemas/plugin.schema.json](./schemas/plugin.schema.json) 填寫中繼資料：

```json
{
  "id": "my-awesome-skill",
  "name": "My Awesome Skill",
  "version": "1.0.0",
  "summary": "一句話清楚說明這個套件的核心用途（10-160 字）。",
  "description": "詳細說明套件解決的問題、適用場景與主要功能。",
  "type": "skill",
  "category": "coding",
  "author": {
    "name": "Your Name",
    "github": "your-github-handle"
  },
  "license": "MIT",
  "compatibility": ["Claude Code", "Cursor", "Antigravity"],
  "tags": ["automation", "code-quality"],
  "install": {
    "command": "npx agenthub add my-awesome-skill",
    "manual": "複製 plugins/my-awesome-skill/SKILL.md 至專案的 skills 目錄。"
  },
  "repository": "https://github.com/your-github-handle/my-awesome-skill",
  "updatedAt": "2026-12-01",
  "featured": false
}
```

#### 允許的枚舉值

- **`type`**：`skill`、`plugin`、`mcp`、`workflow`
- **`category`**：`coding`、`testing`、`devops`、`docs`、`data`、`productivity`
- **`compatibility`**：`Claude Code`、`Cursor`、`Antigravity`、`VS Code`、`CLI`

### 3. 撰寫 `SKILL.md`

`SKILL.md` 為必填檔案，建議包含：
- 適用時機（When to use）
- 執行步驟或規則（Instructions）
- 輸入 / 輸出範例（Examples）

### 4. 本地驗證與建置索引

提交 PR 前，請務必在專案根目錄執行：

```bash
npm run validate
npm run build
npm test
```

確認所有檢查通過後，將 `plugins/<id>/` 以及更新後的 `registry/marketplace.json`、`docs/data/marketplace.json`、`README.md` 一併提交即可。

## 透過 Issue 提案

如果你不熟悉 Git / Pull Request，可以直接開啟一個 **Submit Plugin / Skill** Issue，填寫基本資料，維護者將協助建立與收錄。
