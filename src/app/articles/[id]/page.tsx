import Link from 'next/link';
import { ArticleDetail } from './article-detail';

type ArticlePageProps = {
    params: Promise<{
        id: string;
    }>;
    searchParams?: Promise<{
        mood?: string | string[];
    }>;
};

export default async function ArticlePage({
    params,
    searchParams
}: ArticlePageProps) {
    const { id } = await params;
    const query = await searchParams;

    return (
        <main className="min-h-screen bg-[#050505] px-5 py-8 text-[#d7d7d7] sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
                <Link
                    href={`/${query?.mood ? `?mood=${query.mood}` : ''}`}
                    className="text-sm font-medium text-[#4db4e8] transition hover:text-[#8bd4f6]"
                >
                    Назад к статьям
                </Link>
                <ArticleDetail articleId={Number(id)} mood={query?.mood} />
            </div>
        </main>
    );
}
