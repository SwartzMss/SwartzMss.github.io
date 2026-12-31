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
