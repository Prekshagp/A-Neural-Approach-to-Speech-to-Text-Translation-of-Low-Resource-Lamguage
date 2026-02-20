'use server';
/**
 * @fileOverview A Genkit flow for transcribing audio, correcting, transliterating, and translating it.
 *
 * - transcribeAudio - A function that handles the entire speech-to-text pipeline.
 * - TranscribeAudioInput - The input type for the transcribeAudio function.
 * - TranscribeAudioOutput - The return type for the transcribeAudio function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranscribeAudioInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "An audio file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type TranscribeAudioInput = z.infer<typeof TranscribeAudioInputSchema>;

const TranscribeAudioOutputSchema = z.object({
  language: z.string().describe('The detected language of the audio (e.g., "Konkani", "English").'),
  konkaniDevanagari: z.string().describe('The final, corrected Konkani transcription in Devanagari script.'),
  englishTranslation: z.string().describe('The English translation of the corrected Konkani text.'),
});
export type TranscribeAudioOutput = z.infer<typeof TranscribeAudioOutputSchema>;

export async function transcribeAudio(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
  return transcribeAudioFlow(input);
}

const prompt = ai.definePrompt({
  name: 'transcribeAudioPrompt',
  input: {schema: TranscribeAudioInputSchema},
  output: {schema: TranscribeAudioOutputSchema},
  prompt: `You are an expert linguistic AI. Your task is to process an audio file through a multi-step pipeline:

1.  **Identify Language**: First, identify the primary language spoken in the audio.
2.  **Transcribe**: Transcribe the spoken words into text in its original language.
3.  **Validate**: If the language is not Konkani, stop immediately and set the language field to the detected language, leaving the other fields empty.
4.  **Correct Grammar**: If the language is Konkani, correct any grammatical errors in the Roman script transcription.
5.  **Transliterate**: Transliterate the corrected Roman Konkani text into the Devanagari script. This will be the value for 'konkaniDevanagari'.
6.  **Translate**: Translate the corrected Roman Konkani text into English. This will be the value for 'englishTranslation'.

Execute all these steps and provide the final output in the requested JSON format.

Audio: {{media url=audioDataUri}}`,
});

const transcribeAudioFlow = ai.defineFlow(
  {
    name: 'transcribeAudioFlow',
    inputSchema: TranscribeAudioInputSchema,
    outputSchema: TranscribeAudioOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
