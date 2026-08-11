import { openai } from './openai-client';
import { buildRewritePrompt } from './rewrite-prompt';
import { extractProtectedFacts } from './extract-protected-facts';
import { Mood } from '@/generated/prisma/enums';

type RewriteWithOpenAIParams = {
    mood: Mood;
    title: string;
    content: string;
    requestId?: string;
};

// try/catch?
export async function rewriteWithOpenAI({
    mood,
    title,
    content,
    requestId
}: RewriteWithOpenAIParams) {
    const startedAt = Date.now();
    const facts = extractProtectedFacts(`${title}\n${content}`);

    const prompt = buildRewritePrompt({
        mood,
        title,
        content,
        facts
    });

    const completion = await openai.chat.completions.create({
        // довести до ума
        model: process.env.OPENROUTER_MODEL as string,
        messages: [
            {
                role: 'system',
                content:
                    'Ты редактор новостей. Переписывай стиль текста, но не меняй факты.'
            },
            {
                role: 'user',
                content: prompt
            }
        ]
    });

    const outputText = completion.choices[0].message.content;

    if (!outputText) {
        throw new Error('Invalid model output');
    }

    console.info('[rewrite:ai-complete]', {
        requestId,
        mood,
        durationMs: Date.now() - startedAt,
        model: process.env.OPENROUTER_MODEL
    });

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
