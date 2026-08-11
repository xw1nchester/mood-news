'use client';

import { useRouter } from 'next/navigation';
import type { Mood } from '@/generated/prisma/enums';

type MoodSelectProps = {
    moods: Mood[];
    labels: Record<Mood, string>;
    selectedMood: Mood;
};

export function MoodSelect({ moods, labels, selectedMood }: MoodSelectProps) {
    const router = useRouter();

    return (
        <label className="flex items-center gap-3 text-sm font-medium text-[#b7b7b7]">
            <span>Настроение</span>
            <select
                value={selectedMood}
                onChange={event => {
                    router.push(`/?mood=${event.target.value}`);
                }}
                className="min-w-44 border border-[#2a2a2a] bg-[#181818] px-3 py-2 text-sm font-medium text-white outline-none transition hover:border-[#4a4a4a] focus:border-[#4db4e8]"
            >
                {moods.map(mood => (
                    <option key={mood} value={mood}>
                        {labels[mood]}
                    </option>
                ))}
            </select>
        </label>
    );
}
