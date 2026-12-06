import { defineCollection, z } from "astro:content";

const baseSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  pubDate: z.date(),
  updatedDate: z.date().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  lang: z.enum(['en', 'id']).default('en'),
  coverImage: z.string().optional(),
  coverCredit: z.string().optional(),
  coverCreditUrl: z.string().url().optional(),
});

const projectSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  pubDate: z.date(),
  updatedDate: z.date().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  thumbnail: z.string().optional(),
  github: z.string().optional(),
  demo: z.string().optional(),
  appStore: z.string().url().optional(),
  techStack: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
});

// Pages CMS stores date fields as strings, while existing posts use YAML dates.
const blogDate = z.preprocess((value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : value;
}, z.date());

const blog = defineCollection({
  type: "content",
  schema: baseSchema.extend({
    pubDate: blogDate,
    updatedDate: z.preprocess((value) => value === '' ? undefined : value, blogDate.optional()),
    featured: z.boolean().default(false),
  }),
});

const media = defineCollection({
  type: "content",
  schema: baseSchema,
});

const musics = defineCollection({
  type: "content",
  schema: baseSchema,
});

const projects = defineCollection({
  type: "content",
  schema: projectSchema,
});

const photography = defineCollection({
  type: 'data',
  schema: z.object({
    title: z.string().trim().min(1),
    image: z.string().nullish(),
    alt: z.string().trim().nullish(),
    instagramUrl: z.string().trim().nullish(),
    caption: z.string().trim().nullish(),
    location: z.string().trim().nullish(),
    order: z.number().nullish(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(true),
  }),
});

export const collections = { blog, media, musics, projects, photography };
