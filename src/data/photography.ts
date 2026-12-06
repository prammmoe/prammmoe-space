import type { ImageMetadata } from 'astro'
import { getCollection } from 'astro:content'

const uploads = import.meta.glob<ImageMetadata>('/src/assets/photography/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  import: 'default',
})
const postUrl = /^https:\/\/(?:www\.)?instagram\.com\/(?:p|reel|tv)\/[\w-]+\/?(?:[?#]\S*)?$/

export async function getPhotography() {
  const entries = await getCollection('photography', ({ data }) => !data.draft)
  const photos = await Promise.all(entries.map(async ({ id, data }) => {
    const image = data.image?.startsWith('/src/assets/photography/') ? await uploads[data.image]?.() : undefined
    const instagramUrl = data.instagramUrl && postUrl.test(data.instagramUrl)
      ? `https://www.instagram.com${new URL(data.instagramUrl).pathname.replace(/\/$/, '')}/`
      : undefined

    return { ...data, id, image, instagramUrl, alt: data.alt || data.title }
  }))

  return photos.filter(({ image, instagramUrl }) => image || instagramUrl)
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.title.localeCompare(b.title) || a.id.localeCompare(b.id))
}

export type Photo = Awaited<ReturnType<typeof getPhotography>>[number]

export function hasPhotoImage(photo: Photo): photo is Photo & { image: ImageMetadata } {
  return photo.image !== undefined
}
