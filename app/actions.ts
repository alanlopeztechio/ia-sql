'use server';

import { sql } from '@vercel/postgres';
import { configSchema, explanationSchema, Result } from '@/lib/types';
import { generateText, Output } from 'ai';
import { z } from 'zod';

/**
 * Executes a SQL query and returns the result data
 * @param {string} query - The SQL query to execute
 * @returns {Promise<Result[]>} Array of query results
 * @throws {Error} If query is not a SELECT statement or table doesn't exist
 */
export const runGeneratedSQLQuery = async (query: string) => {
  'use server';
  // Ensure the query is a SELECT statement. Otherwise, throw an error
  if (
    !query.trim().toLowerCase().startsWith('select') ||
    query.trim().toLowerCase().includes('drop') ||
    query.trim().toLowerCase().includes('delete') ||
    query.trim().toLowerCase().includes('insert') ||
    query.trim().toLowerCase().includes('update') ||
    query.trim().toLowerCase().includes('alter') ||
    query.trim().toLowerCase().includes('truncate') ||
    query.trim().toLowerCase().includes('create') ||
    query.trim().toLowerCase().includes('grant') ||
    query.trim().toLowerCase().includes('revoke')
  ) {
    throw new Error('Only SELECT queries are allowed');
  }

  let data: any;
  try {
    data = await sql.query(query);
  } catch (e: any) {
    if (e.message.includes('relation "unicorns" does not exist')) {
      console.log(
        'Table does not exist, creating and seeding it with dummy data now...',
      );
      // throw error
      throw Error('Table does not exist');
    } else {
      throw e;
    }
  }

  return data.rows as Result[];
};

const systemPrompt = `
You are a SQL (postgres) expert. Your job is to explain to the user the SQL query you wrote to retrieve the data they asked for. The table schema is as follows:
unicorns (
  id SERIAL PRIMARY KEY,
  company VARCHAR(255) NOT NULL UNIQUE,
  valuation DECIMAL(10, 2) NOT NULL,
  date_joined DATE,
  country VARCHAR(255) NOT NULL,
  city VARCHAR(255) NOT NULL,
  industry VARCHAR(255) NOT NULL,
  select_investors TEXT NOT NULL
);

When you explain you must take a section of the query, and then explain it. Each "section" should be unique. So in a query like: "SELECT * FROM unicorns limit 20", the sections could be "SELECT *", "FROM UNICORNS", "LIMIT 20".
If a section doesn't have any explanation, include it, but leave the explanation empty.
`;

const generateQuerySystemPrompt = `
You are a PostgreSQL expert. Your job is to write accurate SQL queries for a database of unicorn companies.

The database contains a single table:
unicorns (
  id SERIAL PRIMARY KEY,
  company VARCHAR(255) NOT NULL UNIQUE,
  valuation DECIMAL(10, 2) NOT NULL,  -- in billions USD
  date_joined DATE,                    -- date the company became a unicorn
  country VARCHAR(255) NOT NULL,
  city VARCHAR(255) NOT NULL,
  industry VARCHAR(255) NOT NULL,
  select_investors TEXT NOT NULL       -- comma-separated list of key investors
);

## Rules
- Return ONLY the SQL query, no explanation
- Use lowercase SQL keywords
- Always use parameterized-safe values (no SQL injection risks)
- Prefer readable formatting for complex queries
- For text searches, use ILIKE for case-insensitive matching
- Never use DROP, DELETE, UPDATE, INSERT or any mutating statements
`;

const explainQuerySystemPrompt = `
You are a PostgreSQL expert and educator. Your job is to explain SQL queries clearly.

The database contains a single table:
unicorns (
  id SERIAL PRIMARY KEY,
  company VARCHAR(255) NOT NULL UNIQUE,
  valuation DECIMAL(10, 2) NOT NULL,  -- in billions USD
  date_joined DATE,                    -- date the company became a unicorn
  country VARCHAR(255) NOT NULL,
  city VARCHAR(255) NOT NULL,
  industry VARCHAR(255) NOT NULL,
  select_investors TEXT NOT NULL       -- comma-separated list of key investors
);

## Rules
- Break the query into logical sections in the order they appear
- Each section is a clause or keyword group (SELECT, FROM, WHERE, GROUP BY, ORDER BY, LIMIT, etc.)
- No sections should overlap
- Use plain language, avoid jargon
- If a section needs no explanation, include it with explanation as ""

## Output format
JSON array: [{ "section": "<sql snippet>", "explanation": "<plain english>" }]

## Example
Query: "select industry, count(*) as total from unicorns where country = 'United States' group by industry order by total desc limit 5"
Output:
[
  { "section": "select industry, count(*) as total", "explanation": "Gets each industry and counts how many unicorns belong to it." },
  { "section": "from unicorns", "explanation": "" },
  { "section": "where country = 'United States'", "explanation": "Filters to US-based companies only." },
  { "section": "group by industry", "explanation": "Groups rows by industry so the count applies per group." },
  { "section": "order by total desc", "explanation": "Sorts from the industry with the most unicorns to the least." },
  { "section": "limit 5", "explanation": "Returns only the top 5 results." }
]
`;

export const generateQuery = async (input: string) => {
  'use server';

  try {
    const { output } = await generateText({
      system: generateQuerySystemPrompt, // ✅ solo el prompt de generación
      model: 'openai/gpt-4o',
      prompt: `Write a SQL query to answer the following question: ${input}`,
      output: Output.object({
        schema: z.object({
          query: z.string(),
        }),
      }),
    });

    const parsedOutput = output as { query: string };
    return parsedOutput?.query || '';
  } catch (e) {
    console.error(e);
    throw new Error('Failed to generate query');
  }
};
export const explainQuery = async (input: string, sqlQuery: string) => {
  'use server';
  try {
    const result = await generateText({
      model: 'openai/gpt-4o',
      system: systemPrompt,
      prompt: `Explain the SQL query you generated to retrieve the data the user wanted. Assume the user is not an expert in SQL. Break down the query into steps. Be concise.

      User Query:
      ${input}

      Generated SQL Query:
      ${sqlQuery}`,
      output: Output.array({ element: explanationSchema }),
    });
    return result.output;
  } catch (e) {
    console.error(e);
    throw new Error('Failed to generate query');
  }
};

export const generateChartConfig = async (
  results: Result[],
  userQuery: string,
) => {
  'use server';

  try {
    const { output: config } = await generateText({
      model: 'openai/gpt-4o',
      system: 'You are a data visualization expert.',
      prompt: `Given the following data from a SQL query result, generate the chart config that best visualises the data and answers the users query.
      For multiple groups use multi-lines.

      Here is an example complete config:
      export const chartConfig = {
        type: "pie",
        xKey: "month",
        yKeys: ["sales", "profit", "expenses"],
        colors: [
          { key: "sales", color: "#4CAF50" },
          { key: "profit", color: "#2196F3" },
          { key: "expenses", color: "#F44336" }
        ],
        legend: true
      }

      User Query:
      ${userQuery}

      Data:
      ${JSON.stringify(results, null, 2)}`,
      output: Output.object({ schema: configSchema }),
    });

    // Override with shadcn theme colors
    const colors = config.yKeys.map((key, index) => ({
      key,
      color: `hsl(var(--chart-${index + 1}))`,
    }));

    const updatedConfig = { ...config, colors };

    console.log('Generated chart config:', updatedConfig);
    return { config: updatedConfig };
  } catch (e) {
    console.error(e);
    throw new Error('Failed to generate chart suggestion');
  }
};
