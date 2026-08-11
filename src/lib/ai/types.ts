import { Mood } from "@/generated/prisma/enums";

export const moodLabels: Record<Mood, string> = {
    [Mood.HAPPY]: 'радостном',
    [Mood.SAD]: 'грустном',
    [Mood.NEUTRAL]: 'нейтральном',
    [Mood.IRONIC]: 'ироничном',
    [Mood.DRAMATIC]: 'драматичном'
};
