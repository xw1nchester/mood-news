import { Mood, type Mood as MoodValue } from '@/generated/prisma/enums';

const moods = Object.values(Mood);

export const moodLabels: Record<MoodValue, string> = {
    [Mood.NEUTRAL]: 'Нейтрально',
    [Mood.HAPPY]: 'Радостно',
    [Mood.SAD]: 'Грустно',
    [Mood.IRONIC]: 'Иронично',
    [Mood.DRAMATIC]: 'Драматично'
};

export function getSelectedMood(
    mood: string | string[] | null | undefined
): MoodValue {
    const value = Array.isArray(mood) ? mood[0] : mood;

    return moods.includes(value as MoodValue)
        ? (value as MoodValue)
        : Mood.NEUTRAL;
}
