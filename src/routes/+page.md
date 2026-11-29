---
title: SveltePress
heroImage: /sveltepress.svg
tagline: "锁定 @sveltepress/vite@1.10.0 · Svelte 5 Runes + SvelteKit 3 内联管线 + Vite 8 零外链基准实测"
actions:
  - label: "01. 专属标注与元数据 →"
    type: primary
    to: /01-annotations/
  - label: "02. Mermaid 12 图表"
    to: /02-diagrams/
  - label: "05. Svelte 5 实时代码块"
    to: /05-code-blocks/
features:
  - title: "01. remark-directive 容器与 GFM 警报对照"
    tag: "Chapter 01"
    description: "原生支持 :::note / :::tip[标题] / :::caution 与 <Expansion> 折叠组件；原样检验 GFM > [!NOTE] 引用退化边界。"
    link: /01-annotations/
  - title: "02. SvelteKit 导航级联 Mermaid 12"
    tag: "Chapter 02"
    description: "前置 remarkMermaid 插件配合 +layout.svelte 的 afterNavigate 钩子，跨 SPA 路由与深浅色无缝重绘 SVG。"
    link: /02-diagrams/
  - title: "03. KaTeX 零外链构建与花括号转义"
    tag: "Chapter 03"
    description: "remark-math + rehype-katex 构建期直出公式，通过 HAST 转义拦截 KaTeX 注释层花括号触发的 Svelte 5 模板报错。"
    link: /03-math/
  - title: "04. SvelteKit 强制目录化 +page.md 路由"
    tag: "Chapter 04"
    description: "彻底告别平铺 *.md 与 svelte.config.js：每篇文档独占子目录 +page.md，由 vite.config.ts 统一收敛静态预渲染。"
    link: /04-directory/
  - title: "05. [svp! ++] 指令与 Svelte 5 Runes 实时沙盒"
    tag: "Chapter 05"
    description: "实测 Shiki 双主题、[svp! hl] / [svp! ++] 专属魔法注释、<Tabs> 代码组以及 svelte live 交互式 $state 组件。"
    link: /05-code-blocks/
  - title: "100% 离线字体与 Pagefind 中文分词"
    tag: "Zero CDN"
    description: "彻底剔除 Google Fonts 与远程 Iconify 请求，本地打包 KaTeX woff2 字体并内置 Pagefind zh-cn 离线索引。"
    link: /03-math/
---

## 子模块精确版本档案（`page2401/sveltepress`）

本子站严格派生自 `page2401.github.io/docs/` 标准 GFM 母版，用于量化评估 **SveltePress（基于 Svelte 5 + SvelteKit 3 + Vite 8）** 的 Markdown 方言侵入度与工程演进特征：

| 核心依赖包 | 精确锁定版本 | 在本基准子站中的架构职责与关键变化 |
| :--- | :--- | :--- |
| `@sveltepress/vite` | `1.10.0` | 核心编译插件：将 `+page.md` 经 Unified (Remark/Rehype) 转换为 Svelte 5 组件，内置构建后 `pagefind` 离线索引 |
| `@sveltepress/theme-default` | `8.12.0` | 官方默认文档主题：基于 UnoCSS 构建期原子样式提取，内置 `:::note` 容器、`<Tabs>`、`<Expansion>` 与 `svelte live` |
| `svelte` | `5.59.2` | Svelte 5 Runes 响应式运行时（`$props`、`$state`、`$derived`、`$effect`），直接驱动 Markdown 内联交互组件 |
| `@sveltejs/kit` | `3.4.1` | **SvelteKit 3 重大变更**：彻底废弃外部 `svelte.config.js`，所有 `paths.base` 与 `adapter` 均内联至 `vite.config.ts` |
| `@sveltejs/adapter-static` | `4.0.1` | 配合 `+layout.ts` 的 `prerender = true` 与 `trailingSlash = 'always'` 输出纯静态目录索引 `dist/**/index.html` |
| `vite` | `8.4.0` | Vite 8 高速构建管线，本地内联打包全部脚本、UnoCSS 样式及 KaTeX `.woff2` 字体（`strictZeroCdn`） |
| `katex` / `rehype-katex` | `0.19.1` / `7.0.1` | 构建期静态数学公式排版，配合自定义 `rehypeSvelteSafeHtml` 消除 LaTeX 花括号与 Svelte 模板语法冲突 |
| `mermaid` | `12.3.0` | 本地打包客户端矢量图表引擎，联动 `html.dark` / `data-theme` 与工作台主题双向实时同步 |
