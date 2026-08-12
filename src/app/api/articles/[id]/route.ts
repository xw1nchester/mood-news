import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';
import { getSelectedMood } from '@/src/lib/mood';

export const dynamic = 'force-dynamic';


type ArticleRouteContext = {
    params: Promise<{
        id: string;
    }>;
};

export async function GET(request: NextRequest, context: ArticleRouteContext) {
    const { id } = await context.params;
    const articleId = Number(id);

    if (!Number.isInteger(articleId)) {
        return NextResponse.json({ error: 'Invalid article id' }, { status: 400 });
    }

    const selectedMood = getSelectedMood(
        request.nextUrl.searchParams.get('mood')
    );

    const article = await prisma.article.findUnique({
        where: {
            id: articleId
        },
        include: {
            rewriteArticles: {
                where: {
                    mood: selectedMood
                },
                orderBy: {
                    createdAt: 'desc'
                },
                take: 1
            }
        }
    });

    if (!article) {
        return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    return NextResponse.json({ article });
}
