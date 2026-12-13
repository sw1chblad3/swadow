import { z } from 'zod';

/** Единый контракт с backend/app/schemas.py (camelCase). */

export const presetIdSchema = z.enum(['agency', 'product', 'expert']);
export type PresetId = z.infer<typeof presetIdSchema>;

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const shortText = z.string().min(1).max(300);

export const mediaSlotSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().min(1).max(64),
  resolution: z.string().min(1).max(32),
  alt: z.string().min(1).max(200),
  src: z.string().min(1).max(2000).nullable(),
});
export type MediaSlotConfig = z.infer<typeof mediaSlotSchema>;

export const themeSchema = z.object({
  bgPrimary: hexColor,
  bgSecondary: hexColor,
  accentPrimary: hexColor,
  accentSoft: hexColor,
  accentDeep: hexColor,
});

export const heroSchema = z.object({
  badge: shortText,
  titleLines: z.array(z.string().min(1).max(60)).min(2).max(3),
  accentLine: z.number().int().min(0).max(2),
  subtitle: z.string().min(1).max(400),
  ctaPrimary: z.string().min(1).max(40),
  ctaSecondary: z.string().min(1).max(40),
  chips: z.array(z.string().min(1).max(24)).length(3),
  media: mediaSlotSchema,
});

export const bentoItemSchema = z.object({
  id: z.string().min(1).max(32),
  title: z.string().min(1).max(80),
  text: z.string().min(1).max(240),
  viz: z.enum(['spark', 'pulse', 'bars', 'orbit', 'grid', 'none']),
  metric: z
    .object({ value: z.string().min(1).max(24), label: z.string().min(1).max(48) })
    .nullable(),
});
export type BentoItem = z.infer<typeof bentoItemSchema>;

export const caseStudySchema = z.object({
  id: z.string().min(1).max(32),
  title: z.string().min(1).max(100),
  category: z.string().min(1).max(48),
  year: z.string().length(4),
  tags: z.array(z.string().min(1).max(24)).min(2).max(4),
  summary: shortText,
  challenge: shortText,
  solution: shortText,
  results: z.array(z.string().min(1).max(80)).min(2).max(4),
  media: mediaSlotSchema,
});
export type CaseStudy = z.infer<typeof caseStudySchema>;

export const calcOptionSchema = z.object({
  id: z.string().min(1).max(32),
  label: z.string().min(1).max(64),
  price: z.number().int().nonnegative(),
  days: z.number().int().nonnegative(),
});
export type CalcOption = z.infer<typeof calcOptionSchema>;

export const calcComplexitySchema = z.object({
  id: z.string().min(1).max(32),
  label: z.string().min(1).max(40),
  multiplier: z.number().min(0.5).max(3),
});
export type CalcComplexity = z.infer<typeof calcComplexitySchema>;

export const metricSchema = z.object({
  id: z.string().min(1).max(32),
  label: z.string().min(1).max(80),
  value: z.number(),
  prefix: z.string().max(8),
  suffix: z.string().max(8),
  decimals: z.number().int().min(0).max(2),
});
export type Metric = z.infer<typeof metricSchema>;

export const processStepSchema = z.object({
  id: z.string().min(1).max(32),
  phase: z.string().min(1).max(8),
  title: z.string().min(1).max(80),
  text: z.string().min(1).max(240),
  duration: z.string().min(1).max(24),
});
export type ProcessStep = z.infer<typeof processStepSchema>;

export const faqItemSchema = z.object({
  id: z.string().min(1).max(32),
  q: z.string().min(1).max(160),
  a: z.string().min(1).max(500),
});
export type FaqItem = z.infer<typeof faqItemSchema>;

export const botSchema = z.object({
  title: shortText,
  subtitle: shortText,
  greeting: z.string().min(1).max(300),
  note: z.string().min(1).max(200),
  quickReplies: z.array(z.string().min(1).max(60)).length(4),
  answers: z
    .array(
      z.object({
        keys: z.array(z.string().min(1).max(32)).min(1).max(6),
        text: z.string().min(1).max(300),
      }),
    )
    .min(3)
    .max(6),
  fallback: z.string().min(1).max(300),
});
export type BotConfig = z.infer<typeof botSchema>;

export const siteConfigSchema = z.object({
  id: presetIdSchema,
  meta: z.object({
    title: z.string().min(1).max(120),
    description: z.string().min(1).max(300),
  }),
  brand: z.object({
    name: z.string().min(1).max(32),
    developer: z.string().min(1).max(32),
    tagline: z.string().min(1).max(120),
  }),
  theme: themeSchema,
  nav: z
    .array(
      z.object({
        label: z.string().min(1).max(32),
        href: z.string().regex(/^#[a-z-]+$/),
      }),
    )
    .min(4)
    .max(6),
  hero: heroSchema,
  marquee: z.object({ items: z.array(z.string().min(1).max(40)).min(6).max(16) }),
  bento: z.object({
    title: shortText,
    subtitle: shortText,
    items: z.array(bentoItemSchema).length(6),
  }),
  showcase: z.object({
    title: shortText,
    subtitle: shortText,
    cases: z.array(caseStudySchema).min(3).max(6),
  }),
  compare: z.object({
    title: shortText,
    subtitle: shortText,
    beforeLabel: z.string().min(1).max(32),
    afterLabel: z.string().min(1).max(32),
    beforeTitle: z.string().min(1).max(64),
    afterTitle: z.string().min(1).max(64),
    beforePoints: z.array(z.string().min(1).max(80)).length(4),
    afterPoints: z.array(z.string().min(1).max(80)).length(4),
  }),
  metrics: z.object({ title: shortText, items: z.array(metricSchema).length(4) }),
  calculator: z.object({
    title: shortText,
    subtitle: shortText,
    currency: z.string().length(3),
    base: z.number().int().nonnegative(),
    baseDays: z.number().int().positive(),
    perPage: z.number().int().nonnegative(),
    perPageDays: z.number().nonnegative(),
    pagesMin: z.number().int().positive(),
    pagesMax: z.number().int().positive(),
    pagesDefault: z.number().int().positive(),
    options: z.array(calcOptionSchema).min(3).max(6),
    complexity: z.array(calcComplexitySchema).length(3),
  }),
  process: z.object({
    title: shortText,
    subtitle: shortText,
    steps: z.array(processStepSchema).length(4),
  }),
  faq: z.object({ title: shortText, items: z.array(faqItemSchema).min(3).max(8) }),
  bot: botSchema,
  contacts: z.object({
    title: shortText,
    subtitle: shortText,
    email: z.string().email(),
    phone: z.string().min(5).max(20),
    telegram: z.string().url(),
    max: z.string().url(),
    github: z.string().url().nullable(),
    location: z.string().min(1).max(80),
    socials: z
      .array(z.object({ label: z.string().min(1).max(32), url: z.string().url() }))
      .max(4),
  }),
  footer: z.object({
    note: z.string().min(1).max(160),
    legal: z.string().min(1).max(120),
  }),
});
export type SiteConfig = z.infer<typeof siteConfigSchema>;

export const presetsFileSchema = z
  .object({
    version: z.string().min(1).max(16),
    presets: z.record(presetIdSchema, siteConfigSchema),
  })
  .superRefine((file, ctx) => {
    for (const key of presetIdSchema.options) {
      const preset = file.presets[key];
      if (preset.id !== key) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Preset id mismatch for key "${key}"`,
          path: ['presets', key, 'id'],
        });
      }
    }
  });
export type PresetsFile = z.infer<typeof presetsFileSchema>;

export type ApiSource = 'api' | 'fallback';

export interface LeadPayload {
  name: string;
  email: string;
  message: string;
  company: string | null;
  budget: string | null;
  preset: PresetId;
  website: string;
  consent: boolean;
}

export interface LeadResponse {
  ok: true;
  id: number;
  message: string;
}

export interface Quote {
  price: number;
  days: number;
}