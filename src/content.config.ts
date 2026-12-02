import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/posts'
  }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    description: z.string(),
    category: z.string(),
    publishedAt: z.coerce.date(),
    author: z.string(),
    thumbnail: z.string().optional().default(''),
    draft: z.boolean().default(false),
    publishAt: z.preprocess((value) => value === '' || value === null ? undefined : value, z.coerce.date().optional())
  })
});

export const collections = { posts };
