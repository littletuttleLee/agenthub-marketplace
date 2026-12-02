---
name: api-doc-weaver
description: 從後端路由與型別定義自動生成 OpenAPI 與 Markdown API 文件。
---

# API Doc Weaver

## 適用時機

- 新增或修改後端 API 端點後需要同步更新對外文件
- 將既有未文件化的服務整理為標準 OpenAPI 3.1 YAML

## 產出規範

1. 列出 HTTP Method、路徑、驗證需求與 Rate Limit。
2. 以表格完整標註 Path / Query / Body 參數型別、必填狀態與預設值。
3. 提供至少一組成功回應（2xx）與常見錯誤回應（400 / 401 / 404）的 JSON 範例。
4. 附上可直接執行的 `curl` 範例指令。
