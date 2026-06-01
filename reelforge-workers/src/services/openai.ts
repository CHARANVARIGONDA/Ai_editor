import OpenAI from 'openai';
import type { ChatCompletionMessageParam, ChatCompletionCreateParamsNonStreaming } from 'openai/resources/chat/completions';
import { retry } from '../utils/retry';

const openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function chatComplete(
  messages: ChatCompletionMessageParam[],
  responseFormat?: ChatCompletionCreateParamsNonStreaming['response_format'],
): Promise<string> {
  return retry(async () => {
    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages,
      max_tokens: 4000,
      response_format: responseFormat,
    });

    return response.choices[0]?.message.content ?? '';
  }, 3, 2000);
}

export default openaiClient;
