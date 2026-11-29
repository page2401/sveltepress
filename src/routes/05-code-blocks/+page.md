---
title: "05. 高阶代码块与语法高亮"
description: "实测 SveltePress 基于 Shiki 3 的 title/ln 元数据、[svp! hl]/[svp! ++] 专属魔法指令、<Tabs> 代码组与 Svelte 5 $state 实时交互组件。"
---

# 05. 高阶代码块与语法高亮（SveltePress + Shiki + Svelte 5 实时组件）

`@sveltepress/vite@1.10.0` 与 `@sveltepress/theme-default@8.12.0` 底层采用 **Shiki (`github-light` / `night-owl` 双主题 CSS 变量)** 在构建期预渲染代码块，但定义了一套**区别于 VitePress `[!code ++]` 的专属指令方言（`// [svp! hl]`、`// [svp! ++]`）**，并提供了极具特色的 **`svelte live` 实时编译组件沙盒**。

## 1. 代码块文件名标题栏与行号（`title="..." ln`）

母版只能以粗体文本标注文件名；派生到 SveltePress 后，通过在代码块信息串追加 `title="scripts/resolve-route.ts" ln` 即可原生渲染顶部标题栏、行号列与右上角一键复制按钮：

```ts title="scripts/resolve-route.ts" ln
export interface RouteContext {
  basePath: string
  slug: string
  cleanUrls: boolean
}

export function formatDocRoute(ctx: RouteContext): string {
  const prefix = ctx.basePath.endsWith('/') ? ctx.basePath : `${ctx.basePath}/`
  const normalized = ctx.slug.replace(/^\/+|\/+$/g, '')
  if (!normalized || normalized === 'index') return prefix
  return ctx.cleanUrls ? `${prefix}${normalized}/` : `${prefix}${normalized}.html`
}
```

## 2. 关键行聚焦与高亮（`// [svp! hl]` 魔法注释）

与 VitePress 的花括号行号后缀不同，SveltePress 在送入 Shiki 词法分析器**之前**会先由 `prepareCodeBlock` 扫描并剥离行尾的 `// [svp! hl]`（单行高亮）与 `// [svp! hl:3]`（连续高亮 3 行）标记。因此即便在严格的 `json` 代码块中使用该注释，剥离后交给 Shiki 的依然是合法 JSON，第 `3` 行与第 `7–9` 行会被精准叠加高亮背景层：

```json title="benchmark.config.json" ln
{
  "id": "ssg-benchmark",
  "routeStyle": "clean", // [svp! hl]
  "strictZeroCdn": true,
  "markdown": {
    "mathEngine": "katex",
    "diagramEngine": "mermaid", // [svp! hl:3]
    "lineHighlight": true,
    "codeTransformers": ["diff", "focus"]
  }
}
```

## 3. 保留 TypeScript 词法着色的行级 Diff（`// [svp! --]` / `// [svp! ++]`）

使用 SveltePress 专属的 `// [svp! --]` 与 `// [svp! ++]` 替代母版纯文本 `diff` 语言标识，既保留完整的 TypeScript 关键字与类型高亮，又自动叠加红绿增删背景与行首 `-` / `+` 标记（注意：若直接照搬 VitePress 的 `// [!code ++]` 在 SveltePress 中只会被当作普通注释输出）：

```ts title="scripts/mount-subsite.ts" ln
export function mountSubsite(baseDir: string, subPath: string): string | null {
  const cleanRel = decodeURIComponent(subPath).replace(/\.\./g, '') // [svp! --]
  return `${baseDir}/${cleanRel}` // [svp! --]
  const resolvedBase = path.resolve(baseDir) // [svp! ++]
  const target = path.resolve(resolvedBase, decodeURIComponent(subPath).replace(/^\/+/, '')) // [svp! ++]
  return target.startsWith(`${resolvedBase}${path.sep}`) ? target : null // [svp! ++]
}
```

## 4. 多语言运行时命令组（原生 `<Tabs>` + `<TabPanel>`）

`@sveltepress/theme-default` 的 `componentImports` 插件检测到文档中出现 `<Tabs>` 与 `<TabPanel>` 时会自动注入组件导入。设置 `bodyPadding={false}` 可令代码块与标签卡片边框无缝贴合：

<Tabs activeName="Node.js (package.json)" bodyPadding={false}>
  <TabPanel name="Node.js (package.json)">

```bash
npm ci && npm run build && touch dist/.nojekyll
```

  </TabPanel>
  <TabPanel name="Deno 2 (deno.json)">

```bash
deno task build
```

  </TabPanel>
  <TabPanel name="Python (requirements.txt)">

```bash
pip install -r requirements.txt && sphinx-build -b dirhtml . _build/dirhtml
```

  </TabPanel>
  <TabPanel name="Ruby (Gemfile)">

```bash
bundle install && bundle exec jekyll build
```

  </TabPanel>
</Tabs>

## 5. Svelte 5 `$state` Runes 实时交互组件（`svelte live` 原生沙盒）

SveltePress 最核心的差异化能力在于围栏标记 ```` ```svelte live ````：构建期自动提取代码块生成独立的 Svelte 5 组件并内联挂载，下方附带源码折叠面板。以下组件使用 Svelte 5 原生 `$state` 与 `$derived` Runes 实时推演本子站的路由映射、`strictZeroCdn` 离线预算与 `dist/.nojekyll` 产物结构：

```svelte live
<script>
  const presets = [
    { label: '01. 标注页', slug: '01-annotations' },
    { label: '04. 嵌套子页 A', slug: '04-directory/nested/01-order-and-url' },
    { label: '05. 代码块页', slug: '05-code-blocks' },
  ]

  let slug = $state('05-code-blocks')
  let trailingSlash = $state(true)
  let strictZeroCdn = $state(true)
  let nojekyll = $state(true)

  const sourceFile = $derived(`src/routes/${slug}/+page.md`)
  const distFile = $derived(
    trailingSlash ? `dist/${slug}/index.html` : `dist/${slug}.html`
  )
  const publicUrl = $derived(
    trailingSlash ? `/sveltepress/${slug}/` : `/sveltepress/${slug}.html`
  )
</script>

<div class="rune-card">
  <div class="rune-header">
    <strong>Svelte 5 <code>$state</code> + <code>$derived</code> 路由构建推演器</strong>
    <span class="rune-badge">{strictZeroCdn ? 'strictZeroCdn: ON' : 'CDN: WARN'}</span>
  </div>

  <div class="rune-presets">
    {#each presets as item}
      <button
        type="button"
        class:active={slug === item.slug}
        onclick={() => (slug = item.slug)}
      >
        {item.label}
      </button>
    {/each}
  </div>

  <div class="rune-toggles">
    <label>
      <input type="checkbox" bind:checked={trailingSlash} />
      <span>trailingSlash = 'always'</span>
    </label>
    <label>
      <input type="checkbox" bind:checked={strictZeroCdn} />
      <span>strictZeroCdn</span>
    </label>
    <label>
      <input type="checkbox" bind:checked={nojekyll} />
      <span>生成 dist/.nojekyll</span>
    </label>
  </div>

  <div class="rune-output">
    <div><span class="k">SvelteKit 源文件：</span><code>{sourceFile}</code></div>
    <div><span class="k">静态预渲染产物：</span><code>{distFile}</code></div>
    <div><span class="k">GitHub Pages 路由：</span><code>{publicUrl}</code></div>
    <div>
      <span class="k">_app 资源保护：</span>
      <code>{nojekyll ? 'dist/.nojekyll (放行 dist/_app/immutable/*)' : '缺失 .nojekyll 将导致 _app/ 404!'}</code>
    </div>
  </div>
</div>

<style>
  .rune-card {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    font-size: 0.9rem;
  }
  .rune-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .rune-badge {
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.15rem 0.55rem;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.15);
    color: #059669;
  }
  :global(html.dark) .rune-badge {
    color: #34d399;
  }
  .rune-presets {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .rune-presets button {
    padding: 0.3rem 0.7rem;
    border-radius: 0.45rem;
    border: 1px solid rgba(128, 128, 128, 0.3);
    background: transparent;
    color: inherit;
    cursor: pointer;
    font-size: 0.82rem;
  }
  .rune-presets button.active {
    border-color: #e11d48;
    background: rgba(225, 29, 72, 0.1);
    color: #e11d48;
    font-weight: 600;
  }
  :global(html.dark) .rune-presets button.active {
    border-color: #fb7185;
    color: #fb7185;
  }
  .rune-toggles {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    font-size: 0.82rem;
  }
  .rune-toggles label {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    cursor: pointer;
  }
  .rune-output {
    display: grid;
    gap: 0.35rem;
    padding: 0.7rem 0.85rem;
    border-radius: 0.5rem;
    background: rgba(128, 128, 128, 0.08);
    font-size: 0.83rem;
  }
  .k {
    opacity: 0.75;
  }
</style>
```

## 6. 五大底层高亮与交互代码方言对照小结

| 高亮引擎与框架派系 | 典型采用框架 | 构建期零运行时 JS | 原生行高亮语法 | 保留词法着色的 Diff | 内联实时组件沙盒 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Shiki + SveltePress 指令** | **SveltePress 1.10** | ✅ 双主题内联变量 | ✅ `// [svp! hl]` / `[svp! hl:3]` | ✅ `// [svp! ++]` / `[svp! --]` | ✅ 原生 `svelte live` |
| **Shiki / Expressive Code** | VitePress、Starlight、Fumadocs、Rspress | ✅ 纯静态内联样式 | ✅ `{3,7-9}` / `[!code highlight]` | ✅ `// [!code ++]` | ⚠️ 需 MDX / Vue 导入 |
| **Prism.js** | Docusaurus、VuePress、Eleventy、Gatsby | ✅ 静态 Token 类名 | ✅ `{1,3-5}` / 魔法注释 | ⚠️ 需配 diff 插件 | ⚠️ 需装 live-codeblock |
| **Pygments / Rouge** | MkDocs Material、Sphinx、Pelican、Jekyll | ✅ Python/Ruby 直出 | ✅ `hl_lines` / `emphasize-lines` | ⚠️ 仅标准 `diff` 红绿 | ❌ 纯静态模板 |
| **Chroma / Giallo / hljs** | Hugo、Zola、mdBook | ✅ (mdBook 客户端) | ✅ Hugo/Zola 原生 `hl_lines` | ⚠️ 仅标准 `diff` 红绿 | ❌ 纯静态模板 |
