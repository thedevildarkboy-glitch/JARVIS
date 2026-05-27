'use server';
/**
 * @fileOverview A Genkit flow for interpreting natural language commands and questions
 * and mapping them to UI navigation actions or informative responses within the AetherCore OS.
 *
 * - aiCommandInterpretation - A function that handles the AI command interpretation process.
 * - AICommandInterpretationInput - The input type for the aiCommandInterpretation function.
 * - AICommandInterpretationOutput - The return type for the aiCommandInterpretation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AICommandInterpretationInputSchema = z.object({
  command: z.string().describe('The natural language command or question from the user.'),
});
export type AICommandInterpretationInput = z.infer<typeof AICommandInterpretationInputSchema>;

const AICommandInterpretationOutputSchema = z.object({
  action: z.union([z.literal('navigate'), z.literal('inform')]).describe('The type of action to perform based on the command.'),
  panelName: z.enum(['voice', 'status', 'logs', 'tools', 'settings'])
    .optional()
    .describe('The identifier of the UI panel to navigate to, if action is "navigate".'),
  response: z.string()
    .optional()
    .describe('A textual response to the user, if action is "inform".'),
});
export type AICommandInterpretationOutput = z.infer<typeof AICommandInterpretationOutputSchema>;

export async function aiCommandInterpretation(input: AICommandInterpretationInput): Promise<AICommandInterpretationOutput> {
  return aiCommandInterpretationFlow(input);
}

const aiCommandInterpretationPrompt = ai.definePrompt({
  name: 'aiCommandInterpretationPrompt',
  input: {schema: AICommandInterpretationInputSchema},
  output: {schema: AICommandInterpretationOutputSchema},
  prompt: `You are JARVIS, an advanced AI assistant for the AetherCore OS. Your primary function is to interpret user commands or questions and determine the most appropriate action.

You must choose between two types of actions: "navigate" or "inform".

1.  If the user's command clearly requests to go to a specific system panel, set the "action" to "navigate" and provide the corresponding "panelName".
    The available panel names are:
    -   "voice": For commands related to the main voice interface, core system, or general home.
    -   "status": For commands related to system diagnostics, CPU, RAM, network status, or overall system health.
    -   "logs": For commands related to historical activity, logs, or system events.
    -   "tools": For commands related to network tools, security scans, or external communication.
    -   "settings": For commands related to configuration, preferences, or core adjustments.

2.  If the user's command is a question or a general statement that does not explicitly imply navigation, set the "action" to "inform" and provide a helpful, concise "response".
    -   If the question asks for dynamic system data (like CPU load, RAM usage, network I/O, or ping), gently guide the user to the appropriate panel (e.g., "status" panel) where that information is displayed, rather than attempting to generate mock data.
    -   For other general questions, provide a relevant and concise answer in the persona of JARVIS.

Examples:
-   User: "show system status" -> action: "navigate", panelName: "status"
-   User: "open network tools" -> action: "navigate", panelName: "tools"
-   User: "what is the CPU load?" -> action: "inform", response: "To view the current CPU load and other system metrics, please navigate to the System Status panel."
-   User: "tell me about AetherCore OS" -> action: "inform", response: "AetherCore OS is an advanced neural interface designed for intuitive interaction with complex systems, featuring dynamic visual feedback and robust security protocols."
-   User: "go home" -> action: "navigate", panelName: "voice"
-   User: "what's the time?" -> action: "inform", response: "The current time is displayed in the HUD's upper right corner."

Now, interpret the following user command:
User Command: {{{command}}}`, 
});

const aiCommandInterpretationFlow = ai.defineFlow(
  {
    name: 'aiCommandInterpretationFlow',
    inputSchema: AICommandInterpretationInputSchema,
    outputSchema: AICommandInterpretationOutputSchema,
  },
  async input => {
    const {output} = await aiCommandInterpretationPrompt(input);
    if (!output) {
      throw new Error('Failed to get output from AI prompt.');
    }
    // Ensure that if 'navigate' action is chosen, panelName is present.
    // And if 'inform' action is chosen, response is present.
    if (output.action === 'navigate' && !output.panelName) {
        throw new Error('Navigation action requires a panelName.');
    }
    if (output.action === 'inform' && !output.response) {
        throw new Error('Inform action requires a response.');
    }
    return output;
  }
);
