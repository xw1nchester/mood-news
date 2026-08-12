import Link from 'next/link';
import type { Mood } from '@/generated/prisma/enums';

export type ArticleCardArticle = {
    id: number;
    title: string;
    description: string;
    sourceUrl: string;
    pubDate: string;
};

type ArticleCardProps = {
    article: ArticleCardArticle;
    selectedMood: Mood;
};

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
});

export function ArticleCard({ article, selectedMood }: ArticleCardProps) {
    const pubDate = new Date(article.pubDate);
    const formattedDate = dateFormatter.format(pubDate);

    return (
        <article className="relative isolate flex min-h-56 flex-col border border-[#2a2a2a] bg-[#181818] p-5 transition hover:border-[#4a4a4a]">
            <Link
                href={`/articles/${article.id}?mood=${selectedMood}`}
                className="absolute inset-0 z-0 focus:outline-none focus:ring-2 focus:ring-[#4db4e8]"
                aria-label={`РћС‚РєСЂС‹С‚СЊ СЃС‚Р°С‚СЊСЋ: ${article.title}`}
            />

            <div className="pointer-events-none relative z-10 mb-4 flex items-center text-xs text-[#8f8f8f]">
                <time dateTime={pubDate.toISOString()}>{formattedDate}</time>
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
}
