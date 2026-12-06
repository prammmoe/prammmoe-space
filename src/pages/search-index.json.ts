import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'
import { coffeeAnchor, coffeePlaces } from '../data/coffee'
import { readingShelves } from '../data/reading-shelf'
import { gemastik, journal } from '../data/research'
import { services } from '../data/services'
import { moreNavigation, siteNavigation } from '../data/site-navigation'
import { spotifyPlaylists } from '../data/spotify'

export interface SearchEntry {
  title: string
  href: string
  category: 'Page' | 'Article' | 'Project' | 'Publication' | 'Book' | 'Coffee' | 'Music' | 'Film' | 'Service'
  keywords?: string
  lang?: string
}

const mediaCategory = (tags: string[]): 'Book' | 'Film' | 'Article' => {
  const normalized = tags.map((tag) => tag.trim().toLowerCase())
  if (normalized.includes('film')) return 'Film'
  if (normalized.some((tag) => tag === 'book' || tag === 'books')) return 'Book'
  return 'Article'
}

export const GET: APIRoute = async () => {
  const [articles, projects, notes, listeningNotes] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft),
    getCollection('projects', ({ data }) => !data.draft),
    getCollection('media', ({ data }) => !data.draft),
    getCollection('musics', ({ data }) => !data.draft),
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
    ...readingShelves.flatMap(({ title: shelf, books }) => books.map(({ cover, title, author, status }) => ({
      title,
      href: `/books/#${cover}`,
      category: 'Book' as const,
      keywords: [author, status, shelf].join(' '),
    }))),
    ...coffeePlaces.map(({ name, location, drinks, directions, outlets }) => ({
      title: name,
      href: `/coffee/#${coffeeAnchor(name)}`,
      category: 'Coffee' as const,
      keywords: [location, directions, ...drinks, ...(outlets?.flatMap((outlet) => [outlet.name, outlet.destination]) ?? [])].filter(Boolean).join(' '),
    })),
    ...services.map(({ id, title, description }) => ({
      title,
      href: `/services/#${id}`,
      category: 'Service' as const,
      keywords: description,
    })),
    ...spotifyPlaylists.map(({ id, title }) => ({
      title,
      href: `/musics/#${id}`,
      category: 'Music' as const,
      keywords: 'Spotify playlist',
    })),
    ...notes.sort(newestFirst).map(({ slug, data }) => ({
      title: data.title,
      href: `/media/${slug}/`,
      category: mediaCategory(data.tags),
      keywords: [data.description, ...data.tags, slug].filter(Boolean).join(' '),
      lang: data.lang,
    })),
    ...listeningNotes.sort(newestFirst).map(({ slug, data }) => ({
      title: data.title,
      href: `/musics/${slug}/`,
      category: 'Music' as const,
      keywords: [data.description, ...data.tags, slug].filter(Boolean).join(' '),
      lang: data.lang,
    })),
  ]

  return Response.json(entries)
}
