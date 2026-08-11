'use client';

import { useEffect, useRef, useState } from 'react';
import type { Mood } from '@/generated/prisma/enums';

type Rewrite = {
    id: number;
    rewrittenTitle: string;
    rewrittenDescription: string;
};

type RewriteResponse = {
    rewrite: Rewrite;
};

type ArticleRewritePanelProps = {
    articleId: number;
    mood: Mood;
    moodLabel: string;
    initialRewrite?: Rewrite;
};

export function ArticleRewritePanel({
    articleId,
    mood,
    moodLabel,
    initialRewrite
}: ArticleRewritePanelProps) {
    const [rewrite, setRewrite] = useState<Rewrite | undefined>(initialRewrite);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(!initialRewrite);
    const [retryAttempt, setRetryAttempt] = useState(0);
    const rewriteRequestRef = useRef<{
        key: string;
        promise: Promise<Rewrite>;
    } | null>(null);

    useEffect(() => {
        if (rewrite) {
            return;
        }

        const requestKey = `${articleId}:${mood}:${retryAttempt}`;
        let requestPromise = rewriteRequestRef.current?.promise;

        if (rewriteRequestRef.current?.key !== requestKey) {
            requestPromise = fetch('/api/rewrite', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    articleId,
                    mood
                })
            }).then(async response => {
                if (!response.ok) {
                    throw new Error('Failed to rewrite article');
                }

                const data = (await response.json()) as RewriteResponse;

                return data.rewrite;
            });

            rewriteRequestRef.current = {
                key: requestKey,
                promise: requestPromise
            };
        }

        let isActive = true;

        async function loadRewrite() {
            try {
                const nextRewrite = await requestPromise;

                if (isActive) {
                    setRewrite(nextRewrite);
                }
            } catch {
                if (isActive) {
                    setError('Не удалось получить переписанную статью.');
                }
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }

                if (rewriteRequestRef.current?.promise === requestPromise) {
                    rewriteRequestRef.current = null;
                }
            }
        }

        void loadRewrite();

        return () => {
            isActive = false;
        };
    }, [articleId, mood, retryAttempt, rewrite]);

    function handleRetry() {
        rewriteRequestRef.current = null;
        setError(null);
        setIsLoading(true);
        setRetryAttempt(currentAttempt => currentAttempt + 1);
    }

    return (
        <section
            className="border border-[#2a2a2a] bg-[#181818] p-5"
            aria-busy={isLoading}
        >
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#8f8f8f]">
                Настроение: {moodLabel}
            </p>

            {rewrite ? (
                <>
                    <h2 className="text-2xl font-semibold leading-8 text-white">
                        {rewrite.rewrittenTitle}
                    </h2>
                    <p className="mt-4 whitespace-pre-line text-sm leading-6 text-[#d7d7d7]">
                        {rewrite.rewrittenDescription}
                    </p>
                </>
            ) : (
                <div className="flex flex-col items-start gap-4">
                    {isLoading && (
                        <p className="text-sm leading-6 text-[#b7b7b7]">
                            Переписываем статью, это может занять немного
                            времени.
                        </p>
                    )}
                    {error ? (
                        <>
                            <p className="text-sm leading-6 text-[#ff8f8f]">
                                {error}
                            </p>
                            <button
                                type="button"
                                onClick={handleRetry}
                                disabled={isLoading}
                                className="inline-flex border border-[#2a2a2a] bg-[#202020] px-4 py-2 text-sm font-medium text-white transition hover:border-[#4a4a4a] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Попробовать снова
                            </button>
                        </>
                    ) : null}
                </div>
            )}
        </section>
    );
}
