import { NextRequest, NextResponse } from 'next/server';
import { Mood, type Mood as MoodValue } from '@/generated/prisma/enums';
import { prisma } from '@/src/lib/db/prisma';

export const dynamic = 'force-dynamic';

const moods = Object.values(Mood);

type ArticleRouteContext = {
    params: Promise<{
        id: string;
    }>;
};

function getSelectedMood(mood: string | null): MoodValue {
    return moods.includes(mood as MoodValue)
        ? (mood as MoodValue)
        : Mood.NEUTRAL;
}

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
