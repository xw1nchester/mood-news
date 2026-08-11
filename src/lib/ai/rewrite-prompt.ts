import { moodLabels } from './types';
import { ProtectedFacts } from './extract-protected-facts';
import { Mood } from '@/generated/prisma/enums';

type BuildRewritePromptParams = {
    mood: Mood;
    title: string;
    content: string;
    facts: ProtectedFacts;
};

export function buildRewritePrompt({
    mood,
    title,
    content,
    facts
}: BuildRewritePromptParams) {
    return `
Перепиши новость в ${moodLabels[mood]} стиле.

Главное правило:
факты должны остаться теми же.

Нельзя:
- менять имена людей;
- менять названия компаний, организаций и стран;
- менять даты;
- менять числа, проценты, суммы и количества;
- менять места;
- изменять прямые цитаты;
- добавлять события, которых нет в оригинале;
- удалять важные факты.
- Верни только JSON.

JSON format:
{
  "rewrittenTitle": "...",
  "rewrittenContent": "..."
}

Можно:
- менять эмоциональную окраску;
- менять порядок слов;
- делать стиль более выразительным;
- упрощать формулировки, если смысл сохраняется.

Защищённые числа:
${facts.numbers.length ? facts.numbers.join(', ') : 'нет'}

Защищённые даты:
${facts.dates.length ? facts.dates.join(', ') : 'нет'}

Защищённые цитаты:
${facts.quotes.length ? facts.quotes.join('\n') : 'нет'}

Оригинальный заголовок:
${title}

Оригинальный текст:
${content}
`;
}
