import { setMetaTag } from '@/utils/seo'

interface SeoOptions {
  title: string
  description?: string
  keywords?: string
  image?: string
  type?: string
  url?: string
}

export function useSeo() {
  function setSeo(options: SeoOptions) {
    const siteName = 'InfoHub'
    document.title = `${options.title} - ${siteName}`
    if (options.description) setMetaTag('name', 'description', options.description)
    if (options.keywords) setMetaTag('name', 'keywords', options.keywords)
    setMetaTag('property', 'og:title', options.title)
    setMetaTag('property', 'og:site_name', siteName)
    if (options.description) setMetaTag('property', 'og:description', options.description)
    if (options.image) setMetaTag('property', 'og:image', options.image)
    if (options.type) setMetaTag('property', 'og:type', options.type)
    if (options.url) setMetaTag('property', 'og:url', options.url)
  }

  return { setSeo }
}
