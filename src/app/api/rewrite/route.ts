import { NextRequest, NextResponse } from 'next/server';
import { rewriteArticle } from '@/src/lib/ai/rewrite-article';
import { Mood } from '@/generated/prisma/enums';

// TODO возможно как-то умнее можно валидировать переданный mood
const moods = [Mood.NEUTRAL, Mood.HAPPY, Mood.SAD, Mood.IRONIC, Mood.DRAMATIC];

export async function POST(req: NextRequest) {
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

        const rewrite = await rewriteArticle({
            articleId,
            mood
        });

        return NextResponse.json({
            rewrite
        });
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: 'Failed to rewrite article' },
            { status: 500 }
        );
    }
}
