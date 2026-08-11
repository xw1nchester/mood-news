import { openai } from './openai-client';
import { buildRewritePrompt } from './rewrite-prompt';
import { extractProtectedFacts } from './extract-protected-facts';
import { Mood } from '@/generated/prisma/enums';

type RewriteWithOpenAIParams = {
    mood: Mood;
    title: string;
    content: string;
};

export async function rewriteWithOpenAI({
    mood,
    title,
    content
}: RewriteWithOpenAIParams) {
    const facts = extractProtectedFacts(`${title}\n${content}`);

    const prompt = buildRewritePrompt({
        mood,
        title,
        content,
        facts
    });

    // TODO use openrouter
    const response = await openai.responses.create({
        model: 'gpt-4.1-mini',
        input: [
            {
                role: 'system',
                content:
                    'Ты редактор новостей. Переписывай стиль текста, но не меняй факты.'
            },
            {
                role: 'user',
                content: prompt
            }
        ],
        text: {
            format: {
                type: 'json_schema',
                name: 'news_rewrite',
                strict: true,
                schema: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                        rewrittenTitle: {
                            type: 'string'
                        },
                        rewrittenContent: {
                            type: 'string'
                        }
                    },
                    required: ['rewrittenTitle', 'rewrittenContent']
                }
            }
        }
    });

    const outputText = response.output_text;

    const parsed = JSON.parse(outputText) as {
        rewrittenTitle: string;
        rewrittenContent: string;
    };

    return {
        rewrittenTitle: parsed.rewrittenTitle,
        rewrittenContent: parsed.rewrittenContent,
        protectedFacts: facts
        // model: 'gpt-4.1-mini'
    };
}
