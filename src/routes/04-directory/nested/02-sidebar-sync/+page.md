---
title: "嵌套子页 B：多级子目录与侧边栏同步机制"
description: "实测 @sveltepress/theme-default@8.12.0 的显式 sidebar 配置与 AutoSidebarOptions 自动扫描对比。"
---

# 嵌套子页 B：多级子目录与侧边栏同步机制

在纯 Markdown 母版仓库中，新增一篇子目录文档无需修改任何外部配置文件；派生到 **SveltePress (`@sveltepress/theme-default@8.12.0`)** 后，提供两种侧边栏维护模式：

1. **显式声明式 `sidebar`（本站采用）**：在 `vite.config.ts` 的 `defaultTheme({ sidebar: { '/': [...] } })` 中精确编排中文分组名、`collapsible: true` 折叠层级以及上下翻页顺序（`PageSwitcher` 按扁平化后的 `sidebar` 列表自动生成底部“上一篇 / 下一篇”导航）。
2. **构建期自动扫描 `sidebar: { enabled: true }`**：`@sveltepress/theme-default` 支持扫描 `src/routes/**/+page.md` 自动生成侧边栏并在开发服务器监听文件增删实时热更新，但嵌套目录分组名默认取自英文文件夹名（如 `nested`），若需优雅的中文层级标题仍推荐显式配置。

- [返回上一篇：《嵌套子页 A：排序前缀与 URL 纯净度权衡》](/04-directory/nested/01-order-and-url/)
- [返回《04. 目录结构与路由取舍》](/04-directory/)
