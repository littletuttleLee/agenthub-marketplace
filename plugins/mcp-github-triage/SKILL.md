---
name: mcp-github-triage
description: 透過 MCP 自動檢傷分類 GitHub Issues 並偵測重複議題。
---

# MCP GitHub Triage

## 功能清單

- `triage_issue`：讀取指定 Issue 標題與內容，推薦合適的 `labels`（如 `bug`、`enhancement`、`needs-repro`）。
- `find_duplicates`：比對近 90 天內開啟與已關閉的 Issues，列出潛在重複連結。
- `draft_reply`：若缺少重現步驟或版本資訊，自動草擬友善的資訊補充清單。

## 安全建議

- 建議僅授予 `issues:read` 權限於草稿模式；若啟用自動貼標籤，請將權限限縮在單一 Repository。
