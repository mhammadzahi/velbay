import { defineCollection, z } from 'astro:content';

const faq = z.object({ question: z.string(), answer: z.string() });

const projects = defineCollection({
  type: 'content',
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      developer: z.string(),
      developerUrl: z.string().url(),
      island: z.string(),
      city: z.string(),
      emirate: z.enum(['Abu Dhabi', 'Dubai']),
      area: z.string().optional(), // slug of its page in neighborhoods, if it has one
      coordinates: z.object({ lat: z.number(), lng: z.number() }),
      tagline: z.string(),
      summary: z.string(),
      seoTitle: z.string(),
      seoDescription: z.string(),
      published: z.coerce.date(),
      updated: z.coerce.date(), // change this whenever the content changes: it is the sitemap's lastmod
      completion: z.string(),
      configuration: z.string(),
      residencesTotal: z.number().int(),
      heroImage: image(),
      units: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          detail: z.string(),
          kind: z.enum(['apartment', 'townhouse']),
          bedrooms: z.number(),
          count: z.number().int(),
          priceFrom: z.number().int().positive(),
          sizeMin: z.number().int(),
          sizeMax: z.number().int(),
          description: z.string(),
          features: z.array(z.string()),
          plans: z.array(z.object({ src: image(), alt: z.string() })),
        }),
      ),
      retail: z.object({ count: z.number().int(), sizeMin: z.number().int(), sizeMax: z.number().int() }),
      // A plan that does not total 100% fails the build.
      paymentPlan: z
        .array(z.object({ label: z.string(), due: z.string(), percent: z.number().positive() }))
        .refine((p) => p.reduce((sum, s) => sum + s.percent, 0) === 100, 'Payment plan must total 100%'),
      fees: z.object({ registrationPercent: z.number(), administration: z.number(), bookingToken: z.number() }),
      paymentMethods: z.array(z.string()),
      amenities: z
        .array(
          z.object({
            country: z.string(),
            name: z.string(),
            level: z.string(),
            text: z.string(),
            image: image(),
            alt: z.string(),
          }),
        )
        .length(20),
      services: z.array(z.string()),
      differences: z.array(z.object({ title: z.string(), text: z.string() })),
      faqs: z.array(faq),
    }),
});

const neighborhoods = defineCollection({
  type: 'content',
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      order: z.number().int(),
      summary: z.string(),
      // ADREC, value of all real estate transactions, Jan-Sep 2026, AED bn
      transactionsBn: z.number(),
      hasPage: z.boolean().default(false),
      published: z.coerce.date().optional(),
      updated: z.coerce.date().optional(),
      seoTitle: z.string().optional(),
      seoDescription: z.string().optional(),
      image: image().optional(),
      coordinates: z.object({ lat: z.number(), lng: z.number() }).optional(),
      driveTimes: z.array(z.object({ place: z.string(), time: z.string() })).default([]),
      education: z.array(z.object({ name: z.string(), note: z.string() })).default([]),
      healthcare: z.array(z.object({ name: z.string(), note: z.string() })).default([]),
      faqs: z.array(faq).default([]),
    }).refine((n) => !n.hasPage || (n.seoTitle && n.seoDescription && n.published && n.updated), 'An area with a page needs seoTitle, seoDescription, published and updated'),
});

const blog = defineCollection({
  type: 'content',
  schema: ({ image }) =>
    z.object({
      name: z.string(), // headline, also used in lists and breadcrumbs
      seoTitle: z.string().max(65),
      seoDescription: z.string().max(160),
      answer: z.string(), // the main question answered first, shown under the headline
      summary: z.string(),
      published: z.coerce.date(),
      updated: z.coerce.date(),
      image: image(),
      alt: z.string(),
      position: z.string().default('center'),
      enquiry: z.object({ heading: z.string(), text: z.string() }),
      related: z.array(z.object({ href: z.string().startsWith('/'), label: z.string() })).min(2),
      // Official pages only. `date` is the date the source gives itself; `checked` is the day we read it.
      sources: z.array(z.object({ title: z.string(), url: z.string().url(), date: z.string(), checked: z.string() })).min(2),
    }),
});

export const collections = { projects, neighborhoods, blog };
