---
title: "01. 专属标注与元数据"
description: "实测 SveltePress (@sveltepress/theme-default@8.12.0) 的 Frontmatter、:::type[标题] 容器、<Expansion> 折叠组件与 GFM Alerts 退化表现。"
---

# 01. 专属标注与元数据（SveltePress 派生版）

不同静态网站生成器对“提示框 / 标注（Callouts / Admonitions）”和页面元数据的语法约定存在显著分歧。本文件由原始 GFM 母版派生适配至 **SveltePress (`@sveltepress/vite@1.10.0` + `@sveltepress/theme-default@8.12.0`)**，对比记录其语法改造点与 Svelte 模板编译约束。

## 1. Frontmatter 元数据与 Svelte 模板转义机制

SveltePress 采用 `remark-frontmatter` + `yaml` 提取宽松型 YAML 元数据，并将其作为 `fm` 属性注入 `PageLayout.svelte`（支持 `title`、`description`、`home`、`sidebar`、`header`、`lastUpdate` 等字段，无需像 Astro Starlight 那样编写强类型 Zod Schema）：

- **当前页标题字段**：`title: "01. 专属标注与元数据"`
- **页面摘要字段**：`description: "..."`
- **Svelte 模板编译边界**：由于每个 `+page.md` 最终都会被编译为真正的 **Svelte 5 组件**，正文中裸露在反引号之外的 `{表达式}` 与首字母大写的 `<CustomTag>` 会直接交给 Svelte 编译器求值（例如裸写花括号范围会被当作逗号表达式求值，裸写未导入的泛型标签 `<T>` 会触发组件未定义错误）。因此在正文中提及字面量花括号或标签时，务必包裹在行内代码反引号中，或使用 HTML 实体 `&#123;` / `&lt;` 转义。

## 2. 原生提示语义容器（`remark-directive` 方括号标题）

SveltePress 底层基于 `remark-directive` 解析三冒号容器，内置支持 `note`、`info`、`tip`、`warning`、`caution`、`important`、`danger`、`success`、`secondary` 九种类型。注意与 VitePress 的语法差异：**`:::` 与类型名之间不能留空格，且自定义标题必须使用方括号 `:::tip[标题]`**（与 Astro Starlight 同属 `remark-directive` 派系）：

:::note
默认信息提示块：静态站点对比平台的每个子模块均独立维护 `main`（源码）与 `page`（构建产物）双分支，互不污染提交历史。
:::

:::tip[性能优化建议（自定义标题语义）]
在派生到 `remark-directive` 三冒号体系时，VitePress / VuePress 写作 `::: tip 性能优化建议`，而 **SveltePress** 与 Astro Starlight 必须紧贴类型名写作方括号形式 `:::tip[性能优化建议]`，内部同样支持行内代码与加粗强调。
:::

:::warning[版本边界注意]
注意区分各派系关键字命名——`@sveltepress/theme-default@8.12.0` 同时内置了 `warning`、`caution`、`danger` 与 `important` 样式映射，其中 `warning` 与 `caution` 均展示琥珀色三角警示图标，`danger` 展示高危红色警示。
:::

:::caution[不可逆分支覆盖警告]
自动化流水线在向 `page` 分支推送构建产物时会启用 `force_orphan: true`，切勿在 `page` 分支直接手工修改代码！
:::

:::important[SvelteKit 3 零外链内联图标]
`@sveltepress/theme-default` 的九种原生提示框默认均采用内联 SVG 矢量路径，只要不显式传入未本地安装的 `icon="collection:name"` 属性，即天然满足 100% 零外部 Iconify API 请求。
:::

## 3. 可折叠详情容器（原生 `<Expansion>` 组件与 HTML `<details>`）

除标准 HTML `<details>` 外，`@sveltepress/theme-default` 的 `componentImports` 插件会在编译期自动按需导入全局 `<Expansion>` 折叠组件，支持平滑高度过渡动画与 Markdown / Svelte 图标标识：

<Expansion title="点击展开查看 SveltePress 折叠容器源码结构" codeType="md">

```markdown
:::tip[性能优化建议（自定义标题语义）]
SveltePress 使用 remark-directive 标准方括号标签语法定义自定义标题。
:::
```

除了代码块，`<Expansion>` 容器内同样原生支持列表、表格与构建期 KaTeX 数学公式 $f(x) = x^2 + 1$。

</Expansion>

与此同时，母版中的标准 HTML `<details>` 与 `<summary>` 标签在 SveltePress 中亦可零改造直通渲染：

<details>
<summary>点击展开对比原生 HTML &lt;details&gt; 直通表现</summary>

标准 HTML `<details>` 无需加载任何框架专属组件即可在浏览器原生折叠，内嵌公式 $f(x) = x^2 + 1$ 同样由 `rehype-katex` 静态渲染。

</details>

## 4. GitHub 风格引用警报（GFM Alerts）跨框架直通测试

以下三段与**原始母版保持一字不改**，用于实测：SveltePress 默认仅启用了 `remark-gfm`（表格、删除线、任务列表）与 `remark-directive`（`:::note`），**并未内置 GitHub Alert 引用块解析器**，因此下方三段会退化为普通 `<blockquote>` 引用块并原样露出 `[!NOTE]` / `[!IMPORTANT]` / `[!CAUTION]` 字符串：

> [!NOTE]
> 这是一段标准的 GitHub Flavored Markdown `[!NOTE]` 警报文本，用于检验各生成器对母版语法的零改造直通能力。

> [!IMPORTANT]
> 跨平台迁移 Markdown 文档时，是否原生兼容 `> [!IMPORTANT]` 与 `> [!WARNING]` 直接决定了母版文档的派生改造成本。

> [!CAUTION]
> 若目标生成器未内置 GFM Alert 解析器（如 VuePress v1、Starlight 默认配置、Docsify v4 旧插件），上方标记会退化为普通引用块并原样露出 `[!CAUTION]` 字符串。
