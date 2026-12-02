---
name: code-review-pro
description: 系統化審查程式碼變更，聚焦安全性、效能與可維護性。
---

# Code Review Pro

## 適用時機

- 準備合併 Pull Request 前的深度品質檢查
- 審查涉及身分驗證、資料庫查詢或外部輸入的核心模組

## 審查維度

1. **安全性（Security）**：檢查 SQL/Command Injection、XSS、權限繞過、機密資訊外洩。
2. **正確性與邊界條件（Correctness）**：空值處理、非同步競態條件、錯誤吞沒與資源釋放。
3. **效能（Performance）**：N+1 查詢、不必要的重複計算、大型資料串流處理。
4. **可維護性（Maintainability）**：函式職責單一性、命名清晰度與測試覆蓋缺口。

## 輸出格式

```markdown
### [Critical] 檔案路徑:行號 — 問題摘要
- **風險說明**：簡要指出可能造成的影響
- **建議修正**：提供最小可行的修補程式碼
```
