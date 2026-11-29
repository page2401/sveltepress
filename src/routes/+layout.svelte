<script lang="ts">
  import 'katex/dist/katex.min.css'
  import { afterNavigate } from '$app/navigation'
  import { SVELTEPRESS_CONTEXT_KEY } from '@sveltepress/theme-default/context'
  import type { SveltepressContext } from '@sveltepress/theme-default/context'
  import { getContext, hasContext, onMount, tick } from 'svelte'

  const { children } = $props()

  const svpCtx = hasContext(SVELTEPRESS_CONTEXT_KEY)
    ? getContext<SveltepressContext>(SVELTEPRESS_CONTEXT_KEY)
    : undefined

  let renderSeq = 0

  function currentDarkState(): boolean {
    if (typeof document === 'undefined') return false
    const html = document.documentElement
    const attr = html.getAttribute('data-theme')
    if (attr === 'dark') return true
    if (attr === 'light' && !html.classList.contains('dark')) return false
    return html.classList.contains('dark')
  }

  async function renderMermaidDiagrams() {
    if (typeof document === 'undefined') return
    const seq = ++renderSeq
    await tick()
    const containers = Array.from(
      document.querySelectorAll<HTMLElement>('.svp-mermaid[data-mermaid]')
    )
    if (!containers.length) return

    const dark = currentDarkState()
    const { default: mermaid } = await import('mermaid')
    if (seq !== renderSeq) return

    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: dark ? 'dark' : 'default',
    })

    for (let i = 0; i < containers.length; i++) {
      if (seq !== renderSeq) return
      const el = containers[i]
      const encoded = el.getAttribute('data-mermaid') || ''
      const source = decodeURIComponent(encoded).trim()
      if (!source) continue
      const targetTheme = dark ? 'dark' : 'default'
      if (
        el.getAttribute('data-rendered-theme') === targetTheme &&
        el.querySelector('svg')
      ) {
        continue
      }
      try {
        const id = `svp-mmd-${seq}-${i}-${Math.random().toString(36).slice(2, 8)}`
        const { svg } = await mermaid.render(id, source)
        if (seq !== renderSeq) return
        el.innerHTML = svg
        el.setAttribute('data-rendered-theme', targetTheme)
      } catch (err) {
        console.error('[sveltepress:mermaid] Failed to render diagram:', err)
      }
    }
  }

  afterNavigate(() => {
    void renderMermaidDiagrams()
  })

  onMount(() => {
    const html = document.documentElement
    let syncing = false

    const syncFromDom = (mutationAttr?: string | null) => {
      if (syncing) return
      syncing = true
      try {
        let dark: boolean
        if (mutationAttr === 'data-theme') {
          dark = html.getAttribute('data-theme') === 'dark'
          html.classList.toggle('dark', dark)
        } else {
          dark = html.classList.contains('dark')
          html.setAttribute('data-theme', dark ? 'dark' : 'light')
        }
        const mode = dark ? 'dark' : 'light'
        window.localStorage.setItem('SVELTEPRESS_DARK_MODE', mode)
        svpCtx?.isDark?.set(dark)
        void renderMermaidDiagrams()
      } finally {
        syncing = false
      }
    }

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'attributes') {
          syncFromDom(m.attributeName)
          break
        }
      }
    })

    observer.observe(html, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    })

    const onStorage = (e: StorageEvent) => {
      if (
        (e.key === 'page2401-theme' || e.key === 'SVELTEPRESS_DARK_MODE') &&
        (e.newValue === 'dark' || e.newValue === 'light')
      ) {
        const dark = e.newValue === 'dark'
        syncing = true
        try {
          html.classList.toggle('dark', dark)
          html.setAttribute('data-theme', e.newValue)
          window.localStorage.setItem('SVELTEPRESS_DARK_MODE', e.newValue)
          svpCtx?.isDark?.set(dark)
          void renderMermaidDiagrams()
        } finally {
          syncing = false
        }
      }
    }

    window.addEventListener('storage', onStorage)
    void renderMermaidDiagrams()

    return () => {
      observer.disconnect()
      window.removeEventListener('storage', onStorage)
    }
  })
</script>

{@render children?.()}

<style>
  :global(.svp-mermaid) {
    margin: 1.5rem 0;
    padding: 1.25rem 1rem;
    border-radius: 0.75rem;
    border: 1px solid rgba(0, 0, 0, 0.08);
    background: rgba(255, 255, 255, 0.7);
    overflow-x: auto;
    display: flex;
    justify-content: center;
  }

  :global(html.dark .svp-mermaid) {
    border-color: rgba(255, 255, 255, 0.1);
    background: rgba(24, 24, 27, 0.65);
  }

  :global(.svp-mermaid svg) {
    max-width: 100%;
    height: auto;
  }

  :global(.svp-mermaid-source) {
    margin: 0;
    font-size: 0.85rem;
    opacity: 0.75;
    white-space: pre-wrap;
  }

  :global(.katex-display) {
    overflow-x: auto;
    overflow-y: hidden;
    padding: 0.5rem 0;
  }
</style>
