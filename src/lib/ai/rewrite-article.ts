import { Prisma } from '@/generated/prisma/client';
import { Mood } from '@/generated/prisma/enums';
import { prisma } from '@/src/lib/db/prisma';
import { rewriteWithOpenAI } from './rewrite-with-openai';
import { validateRewriteFacts } from './validate-rewrite-facts';

type RewriteArticleParams = {
    articleId: number;
    mood: Mood;
    requestId?: string;
};

export async function rewriteArticle({
    articleId,
    mood,
    requestId
}: RewriteArticleParams) {
    const cachedRewrite = await prisma.rewrittenArticle.findUnique({
        where: {
            articleId_mood: {
                articleId,
                mood
            }
        }
    });

    if (cachedRewrite) {
        console.info('[rewrite:cache-hit]', {
            requestId,
            articleId,
            mood,
            rewriteId: cachedRewrite.id
        });

        return cachedRewrite;
    }

    const article = await prisma.article.findUnique({
        where: { id: articleId }
    });

    if (!article) {
        throw new Error('Article not found');
    }

    console.info('[rewrite:generate]', {
        requestId,
        articleId,
        mood
    });

    const aiResult = await rewriteWithOpenAI({
        mood,
        title: article.title,
        content: article.description,
        requestId
    });

    const factCheck = validateRewriteFacts({
        rewrittenTitle: aiResult.rewrittenTitle,
        rewrittenContent: aiResult.rewrittenContent,
        facts: aiResult.protectedFacts
    });

    if (!factCheck.ok) {
        console.warn('[rewrite:fact-check-failed]', {
            requestId,
            articleId,
            mood,
            missingFacts: factCheck.missingFacts
        });
    }

    try {
        const rewrite = await prisma.rewrittenArticle.create({
            data: {
                articleId,
                mood,
                rewrittenTitle: aiResult.rewrittenTitle,
                rewrittenDescription: aiResult.rewrittenContent,
                factCheckStatus: factCheck.ok ? 'passed' : 'failed',
                factCheckDetails: factCheck.missingFacts
                // model: aiResult.model,
                // promptVersion: 'v1',
            }
        });

        console.info('[rewrite:saved]', {
            requestId,
            articleId,
            mood,
            rewriteId: rewrite.id,
            factCheckOk: factCheck.ok
        });

        return rewrite;
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
        ) {
            const rewrite = await prisma.rewrittenArticle.findUnique({
                where: {
                    articleId_mood: {
                        articleId,
                        mood
                    }
                }
            });

            if (rewrite) {
                console.info('[rewrite:cache-race-hit]', {
                    requestId,
                    articleId,
                    mood,
                    rewriteId: rewrite.id
                });

                return rewrite;
            }
        }

        throw error;
    }
}
