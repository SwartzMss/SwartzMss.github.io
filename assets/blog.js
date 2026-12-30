const root = document.documentElement
document.querySelector('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.theme = root.dataset.theme } catch {}
}
const query = document.querySelector('input[type=search]')
if (query) {
  const links = [...document.querySelectorAll('#results a')]
  const empty = document.querySelector('#no-match')
  if (!links.length) empty.textContent = '还没有发布文章'
  query.oninput = () => {
    const term = query.value.trim().toLowerCase()
    links.forEach(a => { a.hidden = !a.textContent.toLowerCase().includes(term) })
    empty.hidden = links.some(a => !a.hidden)
  }
  query.oninput()
}
