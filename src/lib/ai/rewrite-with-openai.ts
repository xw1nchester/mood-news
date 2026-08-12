import { Mood } from '@/generated/prisma/enums';
import { extractProtectedFacts } from './extract-protected-facts';
import { openai } from './openai-client';
import { buildRewritePrompt } from './rewrite-prompt';

type RewriteWithOpenAIParams = {
    mood: Mood;
    title: string;
    content: string;
    requestId?: string;
};

function getModelOutputPreview(outputText: string) {
    return outputText.slice(0, 1000);
}

function normalizeModelJsonOutput(outputText: string) {
    const trimmed = outputText.trim();

    const fencedJsonMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);

    if (fencedJsonMatch) {
        return fencedJsonMatch[1].trim();
    }

    return trimmed;
}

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
    
    const normalizedOutputText = normalizeModelJsonOutput(outputText);

    console.info('[rewrite:ai-complete]', {
        requestId,
        mood,
        durationMs: Date.now() - startedAt,
        model: process.env.OPENROUTER_MODEL
    });

    let parsed: unknown;

    try {
        parsed = JSON.parse(normalizedOutputText);
    } catch (error) {
        console.warn('[rewrite:ai-invalid-json]', {
            requestId,
            mood,
            outputLength: outputText.length,
            outputPreview: getModelOutputPreview(outputText),
            error
        });

        throw new Error('Model returned invalid JSON');
    }

    if (
        !parsed ||
        typeof parsed !== 'object' ||
        !('rewrittenTitle' in parsed) ||
        !('rewrittenContent' in parsed)
    ) {
        console.warn('[rewrite:ai-invalid-shape]', {
            requestId,
            mood,
            outputLength: outputText.length,
            outputPreview: getModelOutputPreview(outputText),
            parsedType: typeof parsed,
            parsedKeys:
                parsed && typeof parsed === 'object' ? Object.keys(parsed) : []
        });

        throw new Error('Model returned invalid rewrite shape');
    }

    const rewrite = parsed as Record<string, unknown>;

    if (
        typeof rewrite.rewrittenTitle !== 'string' ||
        typeof rewrite.rewrittenContent !== 'string' ||
        rewrite.rewrittenTitle.trim().length === 0 ||
        rewrite.rewrittenContent.trim().length === 0
    ) {
        console.warn('[rewrite:ai-empty-fields]', {
            requestId,
            mood,
            outputLength: outputText.length,
            outputPreview: getModelOutputPreview(outputText),
            rewrittenTitleType: typeof rewrite.rewrittenTitle,
            rewrittenContentType: typeof rewrite.rewrittenContent,
            rewrittenTitleLength:
                typeof rewrite.rewrittenTitle === 'string'
                    ? rewrite.rewrittenTitle.length
                    : null,
            rewrittenContentLength:
                typeof rewrite.rewrittenContent === 'string'
                    ? rewrite.rewrittenContent.length
                    : null
        });

        throw new Error('Model returned empty rewrite fields');
    }

    return {
        rewrittenTitle: rewrite.rewrittenTitle.trim(),
        rewrittenContent: rewrite.rewrittenContent.trim(),
        protectedFacts: facts
    };
}
