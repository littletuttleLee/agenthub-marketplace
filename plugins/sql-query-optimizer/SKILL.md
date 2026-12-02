---
name: sql-query-optimizer
description: 分析 SQL 查詢與 EXPLAIN ANALYZE 執行計畫，提出索引與查詢重寫建議。
---

# SQL Query Optimizer

## 診斷流程

1. 辨識目標資料庫引擎（PostgreSQL / MySQL / SQLite）。
2. 檢查 `Seq Scan`、`Using filesort`、`Using temporary` 與高估計列數節點。
3. 確認 `WHERE`、`JOIN` 與 `ORDER BY` 欄位是否可透過複合索引（Composite Index）覆蓋。
4. 提出非破壞性重寫方案（例如以 `EXISTS` 取代高基數 `IN`、避免在索引欄位上呼叫函式）。

## 輸出結構

- **瓶頸定位**：指出最耗時的執行計畫節點
- **建議索引**：提供 `CREATE INDEX CONCURRENTLY` 語句
- **重寫查詢**：附上等價且更有效率的 SQL
