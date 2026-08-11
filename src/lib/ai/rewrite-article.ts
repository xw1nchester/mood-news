import { Mood } from '@/generated/prisma/enums';
import { prisma } from '@/src/lib/db/prisma';
import { rewriteWithOpenAI } from './rewrite-with-openai';
import { validateRewriteFacts } from './validate-rewrite-facts';

type RewriteArticleParams = {
    articleId: number;
    mood: Mood;
};

export async function rewriteArticle({
    articleId,
    mood
}: RewriteArticleParams) {
    const article = await prisma.article.findFirst({
        where: { id: articleId },
        include: { rewriteArticles: { where: { mood } } }
    });

    if (!article) {
        throw new Error('Article not found');
    }

    if (article.rewriteArticles.length > 0) {
        return article.rewriteArticles[0];
    }

    const aiResult = await rewriteWithOpenAI({
        mood,
        title: article.title,
        content: article.description
    });

    const factCheck = validateRewriteFacts({
        rewrittenTitle: aiResult.rewrittenTitle,
        rewrittenContent: aiResult.rewrittenContent,
        facts: aiResult.protectedFacts
    });

    console.log({ factCheck });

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

    return rewrite;
}
