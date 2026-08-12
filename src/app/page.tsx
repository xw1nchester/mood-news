import { headers } from 'next/headers';
import { Mood } from '@/generated/prisma/enums';
import { ArticleCard, type ArticleCardArticle } from '../components/article-card';
import { MoodSelect } from '../components/mood-select';
import { getSelectedMood, moodLabels } from '../lib/mood';

export const dynamic = 'force-dynamic';

type ArticlesResponse = {
    articles: ArticleCardArticle[];
};

type HomeProps = {
    searchParams?: Promise<{
        mood?: string | string[];
    }>;
};

const moods = Object.values(Mood);

async function getArticles() {
    const requestHeaders = await headers();
    const host = requestHeaders.get('host');
    const protocol = requestHeaders.get('x-forwarded-proto') ?? 'http';
    const baseUrl = host ? `${protocol}://${host}` : 'http://localhost:3000';

    const response = await fetch(`${baseUrl}/api/articles`, {
        cache: 'no-store'
    });

    if (!response.ok) {
        throw new Error('Failed to load articles');
    }

    const data = (await response.json()) as ArticlesResponse;

    return data.articles;
}

export default async function Home({ searchParams }: HomeProps) {
    const params = await searchParams;
    const articles = await getArticles();
    const selectedMood = getSelectedMood(params?.mood);

    return (
        <main className="min-h-screen bg-[#050505] text-[#d7d7d7]">
            <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-8 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-4 border-b border-[#303030] pb-5 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                        Статьи
                    </h1>

                    <MoodSelect
                        moods={moods}
                        labels={moodLabels}
                        selectedMood={selectedMood}
                    />
                </div>

                {articles.length === 0 ? (
                    <div className="border border-[#2a2a2a] bg-[#181818] p-6 text-sm leading-6 text-[#b7b7b7]">
                        Статей не найдено
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {articles.map(article => (
                            <ArticleCard
                                key={article.id}
                                article={article}
                                selectedMood={selectedMood}
                            />
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
