export function setMetaTag(attr: string, key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', content)
}

export function removeMetaTag(attr: string, key: string) {
  const el = document.querySelector(`meta[${attr}="${key}"]`)
  if (el) el.remove()
}
