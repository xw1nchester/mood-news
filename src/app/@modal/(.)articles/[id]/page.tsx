import Link from 'next/link';
import { ArticleDetail } from '../../../articles/[id]/article-detail';
import { ModalScrollLock } from '../../modal-scroll-lock';

type ArticleModalPageProps = {
    params: Promise<{
        id: string;
    }>;
    searchParams?: Promise<{
        mood?: string | string[];
    }>;
};

export default async function ArticleModalPage({
    params,
    searchParams
}: ArticleModalPageProps) {
    const { id } = await params;
    const query = await searchParams;
    const backHref = `/${query?.mood ? `?mood=${query.mood}` : ''}`;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 px-4 py-6 backdrop-blur-sm sm:px-6">
            <ModalScrollLock />
            <div className="mx-auto flex min-h-full w-full max-w-6xl items-center">
                <div className="relative w-full border border-[#303030] bg-[#101010] p-5 shadow-2xl">
                    <div className="mb-5 flex items-center justify-between gap-4">
                        <p className="text-sm font-medium text-[#b7b7b7]">
                            Просмотр статьи
                        </p>
                        <Link
                            href={backHref}
                            className="inline-flex size-9 items-center justify-center border border-[#2a2a2a] text-lg leading-none text-white transition hover:border-[#4a4a4a]"
                            aria-label="Закрыть"
                        >
                            ×
                        </Link>
                    </div>

                    <ArticleDetail articleId={Number(id)} mood={query?.mood} />
                </div>
            </div>
        </div>
    );
}
