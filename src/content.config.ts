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
    description: z.string().default(''),
    // category is retained as an optional legacy field for imported posts.
    category: z.string().optional(),
    area: z.string().optional(),
    genres: z.array(z.string()).optional().default([]),
    keywords: z.array(z.string()).optional().default([]),
    publishedAt: z.coerce.date(),
    author: z.string(),
    thumbnail: z.string().optional().default(''),
    draft: z.boolean().default(false),
  })
});

export const collections = { posts };
