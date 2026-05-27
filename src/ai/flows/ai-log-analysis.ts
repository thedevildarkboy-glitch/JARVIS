'use server';
/**
 * @fileOverview An AI agent that analyzes system log entries.
 *
 * - analyzeLogEntries - A function that handles analyzing system log entries, providing summaries or explanations.
 * - AnalyzeLogEntriesInput - The input type for the analyzeLogEntries function.
 * - AnalyzeLogEntriesOutput - The return type for the analyzeLogEntries function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeLogEntriesInputSchema = z.object({
  logEntries: z
    .array(z.string())
    .describe('A list of recent system log entries for analysis.'),
  userQuery: z
    .string()
    .describe('The user\u0027s question or command regarding the log entries (e.g., \u0027summarize these logs\u0027 or \u0027explain this line\u0027).'),
});
export type AnalyzeLogEntriesInput = z.infer<typeof AnalyzeLogEntriesInputSchema>;

const AnalyzeLogEntriesOutputSchema = z.object({
  analysis: z
    .string()
    .describe('The AI\u0027s summary or explanation of the log entries based on the user\u0027s query.'),
});
export type AnalyzeLogEntriesOutput = z.infer<typeof AnalyzeLogEntriesOutputSchema>;

export async function analyzeLogEntries(
  input: AnalyzeLogEntriesInput
): Promise<AnalyzeLogEntriesOutput> {
  return analyzeLogEntriesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeLogEntriesPrompt',
  input: {schema: AnalyzeLogEntriesInputSchema},
  output: {schema: AnalyzeLogEntriesOutputSchema},
  prompt: `You are an expert system analyst for the AetherCore OS. Your task is to analyze system log entries and provide clear, concise responses.

Here are the recent system log entries:
{{#each logEntries}}
- {{{this}}}
{{/each}}

User's Request: "{{{userQuery}}}"

Based on the user's request and the provided log entries, please provide an analysis.
If the user asks for a summary, summarize the log entries comprehensively.
If the user asks for an explanation of a specific log line, explain that line in detail, referencing the context of other logs if relevant.`,
});

const analyzeLogEntriesFlow = ai.defineFlow(
  {
    name: 'analyzeLogEntriesFlow',
    inputSchema: AnalyzeLogEntriesInputSchema,
    outputSchema: AnalyzeLogEntriesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
