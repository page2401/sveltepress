---
title: "嵌套子页 A：排序前缀与 URL 纯净度权衡"
description: "对比母版 01-order-and-url.md 与 SvelteKit 目录路由及 (01-group) 路由组的排序取舍。"
---

# 嵌套子页 A：排序前缀与 URL 纯净度权衡

在母版目录 `docs/04-directory/nested/` 中，文件名使用 `01-order-and-url.md` 以保证在 Git 与代码编辑器中按阅读顺序排列。派生到 **SveltePress (`src/routes/04-directory/nested/01-order-and-url/+page.md`)** 时，呈现出以下三种工程权衡：

1. **保留目录数字前缀（本站采用）**：目录名保持 `01-order-and-url/`，与基准平台其余子站共享完全一致的 `/sveltepress/04-directory/nested/01-order-and-url/` 测试路由，编辑器树按字典序天然对齐，但目录深度比平铺文件多出一层 `+page.md`。
2. **利用 SvelteKit 括号路由组 `(01)` 隐藏前缀**：SvelteKit 原生支持路由组语法（如 `src/routes/(01-intro)/annotations/+page.md`），圆括号包裹的目录段参与本地文件夹排序但**不会出现在最终 URL 中**——无需像 VitePress 那样额外维护外部 `rewrites` 映射表。
3. **编辑器标签同名困扰**：当在 IDE 中同时打开多章文档时，所有标签页文件名均为 `+page.md`，依赖现代编辑器的“显示父目录名”特性区分章节。

- [返回《04. 目录结构与路由取舍》](/04-directory/)
- [下一篇：《嵌套子页 B：多级子目录与侧边栏同步机制》](/04-directory/nested/02-sidebar-sync/)
