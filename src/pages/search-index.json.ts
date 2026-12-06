import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'
import { gemastik, journal } from '../data/research'
import { moreNavigation, siteNavigation } from '../data/site-navigation'

export interface SearchEntry {
  title: string
  href: string
  category: 'Page' | 'Article' | 'Project' | 'Publication'
  keywords?: string
  lang?: string
}

export const GET: APIRoute = async () => {
  const [articles, projects] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft),
    getCollection('projects', ({ data }) => !data.draft),
  ])
  const newestFirst = (a: { data: { pubDate: Date } }, b: { data: { pubDate: Date } }) =>
    b.data.pubDate.getTime() - a.data.pubDate.getTime()

  const entries: SearchEntry[] = [
    ...[...siteNavigation, ...moreNavigation].map(({ title, href }) => ({ title, href, category: 'Page' as const })),
    { title: 'Experience', href: '/#experience', category: 'Page' },
    { title: 'Contact', href: '/#contact', category: 'Page' },
    ...articles.sort(newestFirst).map(({ slug, data }) => ({
      title: data.title,
      href: `/blog/${slug}/`,
      category: 'Article' as const,
      keywords: [data.description, ...data.tags, slug].join(' '),
      lang: data.lang,
    })),
    ...projects.sort(newestFirst).map(({ slug, data }) => ({
      title: data.title,
      href: `/projects/${slug}/`,
      category: 'Project' as const,
      keywords: [data.description, ...data.tags, ...data.techStack, slug].join(' '),
    })),
    { title: 'PicSweep', href: '/projects/#picsweep', category: 'Project', keywords: 'Android photo cleanup similar photos' },
    { title: 'Nyaris Terkenal', href: '/projects/#nyaris-terkenal', category: 'Project', keywords: 'party game top 100' },
    { title: journal.title, href: '/research/#ppe-detection', category: 'Publication', keywords: journal.summary },
    { title: gemastik.title, href: '/research/#gemastik', category: 'Publication', keywords: `${gemastik.distinction} ${gemastik.summary}`, lang: 'id' },
  ]

  return Response.json(entries)
}
