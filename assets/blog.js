const root = document.documentElement
const themeBtn = document.querySelector('#theme')

if (themeBtn) {
  const syncThemeLabel = () => {
    const isDark = root.dataset.theme === 'dark'
    themeBtn.setAttribute('aria-label', isDark ? '切换到浅色绘本模式' : '切换到夜间台灯模式')
    themeBtn.setAttribute('title', isDark ? '切换到浅色绘本模式' : '切换到夜间台灯模式')
  }
  syncThemeLabel()
  themeBtn.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    try { localStorage.theme = root.dataset.theme } catch {}
    syncThemeLabel()
  }
}

const query = document.querySelector('input[type=search]')
if (query) {
  const links = [...document.querySelectorAll('#results a')]
  const empty = document.querySelector('#no-match')
  const status = document.querySelector('#search-status')
  const emptyText = empty ? empty.querySelector('p') : null

  if (!links.length && emptyText) {
    emptyText.textContent = '还没有发布文章，等第一篇笔记落笔后就可以在这里翻找啦。'
  }

  query.oninput = () => {
    const term = query.value.trim().toLowerCase()
    let visible = 0
    links.forEach(a => {
      const hit = !term || a.textContent.toLowerCase().includes(term)
      a.hidden = !hit
      if (hit) visible += 1
    })
    if (empty) empty.hidden = visible > 0
    if (status) {
      status.hidden = !links.length
      status.textContent = term ? `找到 ${visible} 篇相关笔记` : `共 ${links.length} 篇笔记`
    }
  }
  query.oninput()
}

// Wrap prose code blocks in storybook chalkboard frames with copy button
document.querySelectorAll('.prose pre').forEach(pre => {
  if (pre.closest('.code-frame')) return
  const target = pre.closest('.highlighter-rouge') || pre
  const frame = document.createElement('div')
  frame.className = 'code-frame'
  const bar = document.createElement('div')
  bar.className = 'code-bar'
  bar.innerHTML = '<span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span>'
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'copy-btn'
  btn.textContent = '复制'
  btn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(pre.innerText)
      btn.textContent = '已复制 ✓'
      setTimeout(() => { btn.textContent = '复制' }, 1600)
    } catch {
      btn.textContent = '复制失败'
      setTimeout(() => { btn.textContent = '复制' }, 1600)
    }
  }
  bar.appendChild(btn)
  target.parentNode.insertBefore(frame, target)
  frame.appendChild(bar)
  frame.appendChild(target)
})

document.querySelectorAll('.prose table').forEach(table => {
  if (table.closest('.table-wrap')) return
  const wrap = document.createElement('div')
  wrap.className = 'table-wrap'
  table.parentNode.insertBefore(wrap, table)
  wrap.appendChild(table)
})

// Click-to-zoom lightbox for prose diagrams
const proseImgs = [...document.querySelectorAll('.prose img')]
if (proseImgs.length) {
  const overlay = document.createElement('div')
  overlay.className = 'lightbox'
  overlay.setAttribute('role', 'dialog')
  overlay.setAttribute('aria-modal', 'true')
  overlay.setAttribute('aria-label', '查看大图')
  overlay.hidden = true
  overlay.innerHTML = `
    <div class="lightbox-bar">
      <a class="lightbox-action" data-lightbox-raw target="_blank" rel="noopener">新窗口看原图</a>
      <button type="button" class="lightbox-action lightbox-close" data-lightbox-close aria-label="关闭大图">关闭</button>
    </div>
    <div class="lightbox-stage">
      <img class="lightbox-img" alt="">
    </div>
  `
  document.body.appendChild(overlay)

  const lbImg = overlay.querySelector('.lightbox-img')
  const lbRaw = overlay.querySelector('[data-lightbox-raw]')
  const lbClose = overlay.querySelector('[data-lightbox-close]')
  let lastTrigger = null

  const closeLightbox = () => {
    if (overlay.hidden) return
    overlay.hidden = true
    document.body.style.overflow = ''
    if (lastTrigger) lastTrigger.focus()
    lastTrigger = null
  }

  const openLightbox = img => {
    lastTrigger = img
    const src = img.currentSrc || img.src
    lbImg.src = src
    lbImg.alt = img.alt || ''
    lbRaw.href = src
    overlay.hidden = false
    document.body.style.overflow = 'hidden'
    lbClose.focus()
  }

  proseImgs.forEach(img => {
    img.classList.add('zoomable-img')
    img.tabIndex = 0
    img.setAttribute('role', 'button')
    img.setAttribute('title', '点击查看大图')
    img.addEventListener('click', () => openLightbox(img))
    img.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        openLightbox(img)
      }
    })
  })

  lbClose.addEventListener('click', closeLightbox)
  overlay.addEventListener('click', e => {
    if (e.target === overlay || e.target.classList.contains('lightbox-stage')) {
      closeLightbox()
    }
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !overlay.hidden) closeLightbox()
  })
}
