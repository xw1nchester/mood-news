import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Mood, type Mood as MoodValue } from '@/generated/prisma/enums';
import { prisma } from '@/src/lib/db/prisma';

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

function getSelectedMood(mood: string | string[] | undefined): MoodValue {
    const value = Array.isArray(mood) ? mood[0] : mood;

    return moods.includes(value as MoodValue)
        ? (value as MoodValue)
        : Mood.NEUTRAL;
}

export async function ArticleDetail({ articleId, mood }: ArticleDetailProps) {
    if (!Number.isInteger(articleId)) {
        notFound();
    }

    const selectedMood = getSelectedMood(mood);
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
        notFound();
    }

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
                <Link
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex text-sm font-medium text-[#4db4e8] transition hover:text-[#8bd4f6]"
                >
                    Открыть оригинальный источник
                </Link>
            </section>

            <section className="border border-[#2a2a2a] bg-[#181818] p-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#8f8f8f]">
                    Настроение: {moodLabels[selectedMood]}
                </p>

                {rewrittenArticle ? (
                    <>
                        <h2 className="text-2xl font-semibold leading-8 text-white">
                            {rewrittenArticle.rewrittenTitle}
                        </h2>
                        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-[#d7d7d7]">
                            {rewrittenArticle.rewrittenDescription}
                        </p>
                    </>
                ) : (
                    <p className="text-sm leading-6 text-[#b7b7b7]">
                        Переписанного текста не найдено.
                    </p>
                )}
            </section>
        </article>
    );
}
