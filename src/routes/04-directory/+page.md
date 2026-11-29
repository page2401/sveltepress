---
title: "04. 目录结构与路由取舍"
description: "实测 SveltePress 基于 SvelteKit 3 的强制目录化 +page.md 文件路由约定、svelte.config.js 废除与侧边栏同步取舍。"
---

# 04. 目录结构与路由取舍（SvelteKit `+page.md` 路由基准）

与其他直接将 `01-annotations.md` 映射为 `/01-annotations/` 的静态文档生成器截然不同，**SveltePress 完全复用 SvelteKit 文件系统路由（`src/routes/**/+page.md`）**。这意味着**每一篇独立文档都必须独占一个文件夹并命名为 `+page.md`**，在所有受测框架中呈现出最具辨识度的目录变形：

1. **母版结构（`docs/`）**：平铺 `01-annotations.md` + `04-directory/index.md` + `04-directory/nested/01-order-and-url.md`，相对链接直接指向 `.md` 文件。
2. **各流派目录变形横向对照**：
   - **VitePress v1 / v2**：平铺 `01-annotations.md` 或迁入 `docs/`，可选配 `rewrites` 抹除数字前缀；
   - **VuePress (v1 / v2)**：目录首页必须改名为大写 `README.md`；
   - **Astro Starlight**：迁入 3 层前置目录 `src/content/docs/`，由 Content Layer Zod Schema 统一索引；
   - **SveltePress (`@sveltepress/vite@1.10.0` + SvelteKit 3)**：
     - 所有页面迁入 `src/routes/`，且平铺文件 `01-annotations.md` **必须拆分为目录 `src/routes/01-annotations/+page.md`**（否则 SvelteKit 不会将其识别为路由节点！）；
     - 升级到 **SvelteKit 3 (`@sveltejs/kit@3.4.1`)** 后，框架**强制废除根目录 `svelte.config.js`**（若保留该文件，`@sveltepress/vite` 会在启动时直接抛出断言错误），所有 `paths.base`、`adapter` 与 `prerender` 均收敛至 `vite.config.ts` 的 `svelteKitOptions` 中；
     - 配合 `src/routes/+layout.ts` 导出 `prerender = true` 与 `trailingSlash = 'always'`，`@sveltejs/adapter-static` 会将每个 `+page.md` 编译为标准的 `dist/<route>/index.html` 纯静态目录索引。

## 母版与 SveltePress 物理路径映射对照表

| 母版路径 (`page2401.github.io/docs/`) | SveltePress 物理路径 (`src/routes/`) | 构建产物 (`dist/`) | 线上子站 URL (`/sveltepress`) |
| :--- | :--- | :--- | :--- |
| `index.md` | `src/routes/+page.md` | `dist/index.html` | `/sveltepress/` |
| `01-annotations.md` | `src/routes/01-annotations/+page.md` | `dist/01-annotations/index.html` | `/sveltepress/01-annotations/` |
| `04-directory/index.md` | `src/routes/04-directory/+page.md` | `dist/04-directory/index.html` | `/sveltepress/04-directory/` |
| `04-directory/nested/01-order-and-url.md` | `src/routes/04-directory/nested/01-order-and-url/+page.md` | `dist/04-directory/nested/01-order-and-url/index.html` | `/sveltepress/04-directory/nested/01-order-and-url/` |
| `04-directory/nested/02-sidebar-sync.md` | `src/routes/04-directory/nested/02-sidebar-sync/+page.md` | `dist/04-directory/nested/02-sidebar-sync/index.html` | `/sveltepress/04-directory/nested/02-sidebar-sync/` |

## 嵌套子文档实测入口

:::note[SvelteKit 链接后缀约定]
由于 SvelteKit 路由编译器按 URL 路径而非物理 `.md` 文件名校验预渲染链接，文档内互链需从母版的 `./nested/01-order-and-url.md` 改写为无扩展名路由 `/04-directory/nested/01-order-and-url/`：
:::

- [进入子文档 A：排序前缀与 SvelteKit 路由组 `(group)` 权衡](/04-directory/nested/01-order-and-url/)
- [进入子文档 B：多级 `+page.md` 子目录与侧边栏同步机制](/04-directory/nested/02-sidebar-sync/)
