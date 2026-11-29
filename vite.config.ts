import adapter from '@sveltejs/adapter-static'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import { defaultTheme } from '@sveltepress/theme-default'
import { sveltepress } from '@sveltepress/vite'
import { toHtml } from 'hast-util-to-html'
import rehypeKatex from 'rehype-katex'
import remarkMath from 'remark-math'
import { SKIP, visit } from 'unist-util-visit'
import { defineConfig } from 'vite'

function remarkMermaid() {
  return (tree: any) => {
    visit(tree, 'code', (node: any, idx: number | undefined, parent: any) => {
      if (!parent || idx === undefined || node.lang !== 'mermaid') return
      const raw = String(node.value || '')
      const encoded = encodeURIComponent(raw)
      const escapedFallback = raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\{/g, '&#123;')
        .replace(/\}/g, '&#125;')
      parent.children.splice(idx, 1, {
        type: 'html',
        value: `<div class="svp-mermaid" data-mermaid="${encoded}"><pre class="svp-mermaid-source">${escapedFallback}</pre></div>`,
      })
    })
  }
}

function rehypeSvelteSafeHtml() {
  return (tree: any) => {
    visit(tree, (node: any, idx: number | undefined, parent: any) => {
      if (!parent || idx === undefined) return

      if (node.type === 'element') {
        const cls = node.properties?.className
        const classes = Array.isArray(cls)
          ? cls.map(String)
          : typeof cls === 'string'
            ? cls.split(/\s+/)
            : []
        if (classes.includes('katex') || classes.includes('katex-display')) {
          const safeHtml = toHtml(node)
            .replace(/\{/g, '&#123;')
            .replace(/\}/g, '&#125;')
          parent.children.splice(idx, 1, {
            type: 'raw',
            value: safeHtml,
          })
          return SKIP
        }
      }

      if (
        node.type === 'raw' &&
        typeof node.value === 'string' &&
        node.value.startsWith('<code>{`') &&
        node.value.endsWith('`}</code>')
      ) {
        node.value = node.value.replace(/(?<!\\)\$\{/g, '\\${')
      }
    })
  }
}

export default defineConfig({
  plugins: [
    sveltepress({
      theme: defaultTheme({
        logo: '/sveltepress.svg',
        github: 'https://github.com/page2401/sveltepress',
        navbar: [
          { title: '00. 概览', to: '/' },
          { title: '01. 标注', to: '/01-annotations/' },
          { title: '02. 图表', to: '/02-diagrams/' },
          { title: '03. 公式', to: '/03-math/' },
          { title: '04. 目录', to: '/04-directory/' },
          { title: '05. 代码块', to: '/05-code-blocks/' },
          { title: '对比总站', to: 'https://page.2401.xyz/', external: true },
        ],
        sidebar: {
          '/': [
            {
              title: 'SveltePress 基准测试套件',
              collapsible: false,
              items: [
                { title: '00. 基准总览', to: '/' },
                { title: '01. 专属标注与元数据', to: '/01-annotations/' },
                { title: '02. 流程图与时序图', to: '/02-diagrams/' },
                { title: '03. 数学公式排版', to: '/03-math/' },
                {
                  title: '04. 目录结构与路由取舍',
                  collapsible: true,
                  items: [
                    { title: '章节导览 (+page.md)', to: '/04-directory/' },
                    {
                      title: '嵌套子页 A：排序与 URL',
                      to: '/04-directory/nested/01-order-and-url/',
                    },
                    {
                      title: '嵌套子页 B：侧边栏同步',
                      to: '/04-directory/nested/02-sidebar-sync/',
                    },
                  ],
                },
                { title: '05. 高阶代码块与语法高亮', to: '/05-code-blocks/' },
              ],
            },
          ],
        },
        highlighter: {
          languages: [
            'svelte',
            'ts',
            'js',
            'json',
            'bash',
            'sh',
            'md',
            'markdown',
            'diff',
            'html',
            'css',
          ],
          codeCollapseLines: 0,
        },
        i18n: {
          onThisPage: '本页目录',
          previousPage: '上一篇',
          nextPage: '下一篇',
          expansionTitle: '展开 / 收起实时组件源码',
          expandCode: '展开完整代码',
          footnoteLabel: '脚注',
          searchPlaceholder: '搜索全站离线索引 (Pagefind)...',
          searchNoResults: '未找到与 "{query}" 相关的章节内容',
          searchClose: '关闭',
          searchClear: '清除搜索',
        },
      }),
      siteConfig: {
        title: 'SveltePress',
        description:
          'page2401 静态网站生成基准子站 — SveltePress 1.10.0 + Svelte 5 + SvelteKit 3 + Vite 8',
      },
      remarkPlugins: [remarkMermaid, remarkMath],
      rehypePlugins: [rehypeKatex, rehypeSvelteSafeHtml],
      pagefind: {
        forceLanguage: 'zh-cn',
      },
      svelteKitOptions: {
        preprocess: [vitePreprocess()],
        paths: {
          base: '/sveltepress',
        },
        adapter: adapter({
          pages: 'dist',
          assets: 'dist',
          fallback: undefined,
          strict: false,
        }),
        prerender: {
          handleHttpError: 'warn',
          handleMissingId: 'warn',
        },
      },
    }),
  ],
})
