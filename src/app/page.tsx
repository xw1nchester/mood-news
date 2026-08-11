import Link from 'next/link';
import { headers } from 'next/headers';
import { Mood, type Mood as MoodValue } from '@/generated/prisma/enums';
import { MoodSelect } from '../components/mood-select';

export const dynamic = 'force-dynamic';

type Article = {
    id: number;
    title: string;
    description: string;
    sourceUrl: string;
    pubDate: string;
};

type ArticlesResponse = {
    articles: Article[];
};

type HomeProps = {
    searchParams?: Promise<{
        mood?: string | string[];
    }>;
};

const moods = Object.values(Mood);

const moodLabels: Record<MoodValue, string> = {
    [Mood.NEUTRAL]: 'Нейтрально',
    [Mood.HAPPY]: 'Радостно',
    [Mood.SAD]: 'Грустно',
    [Mood.IRONIC]: 'Иронично',
    [Mood.DRAMATIC]: 'Драматично'
};

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
});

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

function getSelectedMood(mood: string | string[] | undefined): MoodValue {
    const value = Array.isArray(mood) ? mood[0] : mood;

    return moods.includes(value as MoodValue)
        ? (value as MoodValue)
        : Mood.NEUTRAL;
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
                        {articles.map(article => {
                            const pubDate = new Date(article.pubDate);
                            const formattedDate = dateFormatter.format(pubDate);

                            return (
                                <article
                                    key={article.id}
                                    className="relative isolate flex min-h-56 flex-col border border-[#2a2a2a] bg-[#181818] p-5 transition hover:border-[#4a4a4a]"
                                >
                                    <Link
                                        href={`/articles/${article.id}?mood=${selectedMood}`}
                                        className="absolute inset-0 z-0 focus:outline-none focus:ring-2 focus:ring-[#4db4e8]"
                                        aria-label={`Открыть статью: ${article.title}`}
                                    />

                                    <div className="pointer-events-none relative z-10 mb-4 flex items-center text-xs text-[#8f8f8f]">
                                        <time dateTime={pubDate.toISOString()}>
                                            {formattedDate}
                                        </time>
                                    </div>

                                    <h2 className="pointer-events-none relative z-10 text-xl font-semibold leading-7 text-white">
                                        {article.title}
                                    </h2>

                                    <p className="pointer-events-none relative z-10 mt-3 line-clamp-3 text-sm leading-6 text-[#b7b7b7]">
                                        {article.description}
                                    </p>

                                    <Link
                                        href={article.sourceUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="relative z-20 mt-auto pt-5 text-sm font-medium text-[#4db4e8] transition hover:text-[#8bd4f6]"
                                    >
                                        Открыть оригинал
                                    </Link>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}
