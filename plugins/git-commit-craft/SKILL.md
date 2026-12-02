---
name: git-commit-craft
description: 依據 git diff 自動產生符合 Conventional Commits 規範的提交訊息。
---

# Git Commit Craft

## 執行步驟

1. 讀取 `git diff --staged` 變更摘要。
2. 若同時包含多項無關修改，建議拆分為獨立的原子提交（Atomic Commits）。
3. 依據變更性質選擇前綴：`feat`、`fix`、`refactor`、`perf`、`docs`、`test`、`chore`。
4. 產生標題（不超過 72 字元）與條列式變更動機說明。

## 輸出範例

```text
feat(registry): add semantic version validation for plugin manifests

- Enforce strict SemVer regex in scripts/validate.mjs
- Add negative unit tests for malformed version strings
```
