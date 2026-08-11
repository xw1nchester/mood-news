export type ProtectedFacts = {
    numbers: string[];
    dates: string[];
    quotes: string[];
};

export function extractProtectedFacts(text: string): ProtectedFacts {
    const numbers = text.match(/\b\d+(?:[.,]\d+)?%?\b/g) ?? [];

    const dates =
        text.match(
            /\b(?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{4}|\d{1,2}\s+[A-Za-zА-Яа-я]+)\b/g
        ) ?? [];

    const quotes = text.match(/"[^"]+"|«[^»]+»/g) ?? [];

    return {
        numbers: Array.from(new Set(numbers)),
        dates: Array.from(new Set(dates)),
        quotes: Array.from(new Set(quotes))
    };
}
