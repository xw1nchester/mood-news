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
    const article = await prisma.article.findFirst({
        where: { id: articleId },
        include: { rewriteArticles: { where: { mood } } }
    });

    if (!article) {
        throw new Error('Article not found');
    }

    if (article.rewriteArticles.length > 0) {
        console.info('[rewrite:cache-hit]', {
            requestId,
            articleId,
            mood,
            rewriteId: article.rewriteArticles[0].id
        });

        return article.rewriteArticles[0];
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

    const rewrite = await prisma.rewrittenArticle.create({
        data: {
            articleId,
            mood,
            rewrittenTitle: aiResult.rewrittenTitle,
            rewrittenDescription: aiResult.rewrittenContent
            // model: aiResult.model,
            // promptVersion: 'v1',
            // factCheckStatus: factCheck.ok ? 'passed' : 'failed',
            // factCheckDetails: factCheck.missingFacts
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
}
