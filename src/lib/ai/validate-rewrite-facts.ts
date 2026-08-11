import { ProtectedFacts } from './extract-protected-facts';

type ValidateRewriteFactsParams = {
    rewrittenTitle: string;
    rewrittenContent: string;
    facts: ProtectedFacts;
};

export function validateRewriteFacts({
    rewrittenTitle,
    rewrittenContent,
    facts
}: ValidateRewriteFactsParams) {
    const rewritten = `${rewrittenTitle}\n${rewrittenContent}`;

    const missingNumbers = facts.numbers.filter(number => {
        return !rewritten.includes(number);
    });

    const missingDates = facts.dates.filter(date => {
        return !rewritten.includes(date);
    });

    const missingQuotes = facts.quotes.filter(quote => {
        return !rewritten.includes(quote);
    });

    const missingFacts = [
        ...missingNumbers.map(value => ({ type: 'number', value })),
        ...missingDates.map(value => ({ type: 'date', value })),
        ...missingQuotes.map(value => ({ type: 'quote', value }))
    ];

    return {
        ok: missingFacts.length === 0,
        missingFacts
    };
}
