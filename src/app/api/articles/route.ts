import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
    const articles = await prisma.article.findMany({
        orderBy: {
            pubDate: 'desc'
        }
    });

    return NextResponse.json({ articles });
}
