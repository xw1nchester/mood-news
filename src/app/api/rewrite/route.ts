import { NextRequest, NextResponse } from 'next/server';
import { rewriteArticle } from '@/src/lib/ai/rewrite-article';
import { Mood } from '@/generated/prisma/enums';

// TODO возможно как-то умнее можно валидировать переданный mood
const moods = [Mood.NEUTRAL, Mood.HAPPY, Mood.SAD, Mood.IRONIC, Mood.DRAMATIC];

export async function POST(req: NextRequest) {
    const requestId = crypto.randomUUID();

    try {
        const body = await req.json();

        const articleId = body.articleId;
        const mood = body.mood;

        if (!articleId || typeof articleId !== 'number') {
            return NextResponse.json(
                { error: 'articleId is required' },
                { status: 400 }
            );
        }

        if (!moods.includes(mood)) {
            return NextResponse.json(
                { error: 'Invalid mood' },
                { status: 400 }
            );
        }

        console.info('[rewrite:start]', {
            requestId,
            articleId,
            mood
        });

        const rewrite = await rewriteArticle({
            articleId,
            mood,
            requestId
        });

        return NextResponse.json({
            rewrite
        });
    } catch (error) {
        console.error('[rewrite:error]', {
            requestId,
            error
        });

        return NextResponse.json(
            { error: 'Failed to rewrite article' },
            { status: 500 }
        );
    }
}
