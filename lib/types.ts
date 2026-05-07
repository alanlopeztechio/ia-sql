import z from 'zod';

export type Unicorn = {
  id: number;
  company: string;
  valuation: number;
  date_joined: Date | null;
  country: string;
  city: string;
  industry: string;
  select_investors: string;
};

export type Result = Record<string, string | number>;

// export type QueryExplanation = {
//   section: string;
//   explanation: string;
// };

export const explanationSchema = z.object({
  section: z.string(),
  explanation: z.string(),
});

export type QueryExplanation = z.infer<typeof explanationSchema>;

/* ...rest of the file... */

export const configSchema = z.object({
  description: z.string().describe('...'),
  takeaway: z.string().describe('...'),
  type: z.enum(['bar', 'line', 'area', 'pie']),
  title: z.string(),
  xKey: z.string(),
  yKeys: z.array(z.string()),
  multipleLines: z
    .boolean()
    .nullable()
    .describe(
      'For line charts only: whether the chart is comparing groups of data.',
    ),
  measurementColumn: z
    .string()
    .nullable()
    .describe('For line charts only: key for quantitative y-axis column'),
  lineCategories: z
    .array(z.string())
    .nullable()
    .describe(
      'For line charts only: Categories used to compare different lines',
    ),
  colors: z
    .array(
      z.object({
        key: z.string(),
        color: z.string(),
      }),
    )
    .nullable()
    .describe('Mapping of data keys to color values'),
  legend: z.boolean(),
});

export type Config = z.infer<typeof configSchema>;
