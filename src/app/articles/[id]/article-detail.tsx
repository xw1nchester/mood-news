import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Mood, type Mood as MoodValue } from '@/generated/prisma/enums';
import { ArticleRewritePanel } from './article-rewrite-panel';

const moods = Object.values(Mood);

const moodLabels: Record<MoodValue, string> = {
    [Mood.NEUTRAL]: 'Нейтрально',
    [Mood.HAPPY]: 'Радостно',
    [Mood.SAD]: 'Грустно',
    [Mood.IRONIC]: 'Иронично',
    [Mood.DRAMATIC]: 'Драматично'
};

type ArticleDetailProps = {
    articleId: number;
    mood: string | string[] | undefined;
};

type ArticleDetailResponse = {
    article: {
        id: number;
        title: string;
        description: string;
        sourceUrl: string;
        rewriteArticles: {
            id: number;
            rewrittenTitle: string;
            rewrittenDescription: string;
        }[];
    };
};

function getSelectedMood(mood: string | string[] | undefined): MoodValue {
    const value = Array.isArray(mood) ? mood[0] : mood;

    return moods.includes(value as MoodValue)
        ? (value as MoodValue)
        : Mood.NEUTRAL;
}

async function getArticle(articleId: number, mood: MoodValue) {
    const requestHeaders = await headers();
    const host = requestHeaders.get('host');
    const protocol = requestHeaders.get('x-forwarded-proto') ?? 'http';
    const baseUrl = host ? `${protocol}://${host}` : 'http://localhost:3000';
    const searchParams = new URLSearchParams({ mood });

    const response = await fetch(
        `${baseUrl}/api/articles/${articleId}?${searchParams.toString()}`,
        {
            cache: 'no-store'
        }
    );

    if (response.status === 404) {
        notFound();
    }

    if (!response.ok) {
        throw new Error('Failed to load article');
    }

    const data = (await response.json()) as ArticleDetailResponse;

    return data.article;
}

export async function ArticleDetail({ articleId, mood }: ArticleDetailProps) {
    if (!Number.isInteger(articleId)) {
        notFound();
    }

    const selectedMood = getSelectedMood(mood);
    const article = await getArticle(articleId, selectedMood);
    const rewrittenArticle = article.rewriteArticles[0];

    return (
        <article className="grid gap-5 md:grid-cols-2">
            <section className="border border-[#2a2a2a] bg-[#181818] p-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#8f8f8f]">
                    Оригинал
                </p>
                <h1 className="text-2xl font-semibold leading-8 text-white">
                    {article.title}
                </h1>
                <p className="mt-4 whitespace-pre-line text-sm leading-6 text-[#d7d7d7]">
                    {article.description}
                </p>
            </section>

            <ArticleRewritePanel
                key={`${article.id}:${selectedMood}`}
                articleId={article.id}
                mood={selectedMood}
                moodLabel={moodLabels[selectedMood]}
                initialRewrite={rewrittenArticle}
            />
                <Link
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex text-sm font-medium text-[#4db4e8] transition hover:text-[#8bd4f6]"
                >
                    Открыть оригинальный источник
                </Link>
        </article>
    );
}
