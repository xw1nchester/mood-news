import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { XMLParser } from 'fast-xml-parser';
import { htmlToText } from 'html-to-text';
import { PrismaClient } from '@/generated/prisma/client';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error('DATABASE_URL is not set');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const HABR_RSS_URL =
    process.env.HABR_RSS_URL ??
    'https://habr.com/ru/rss/hubs/popular_science/articles/?fl=ru&limit=10';

type HabrRssItem = {
    title: unknown;
    guid?: unknown;
    link: unknown;
    description?: unknown;
    pubDate?: unknown;
};

function asArray<T>(value: T | T[] | undefined): T[] {
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
}

function getTextValue(value: unknown): string {
    if (value === undefined || value === null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') {
        return String(value);
    }
    if (Array.isArray(value)) {
        return value.map(getTextValue).filter(Boolean).join(' ');
    }

    if (typeof value === 'object') {
        const record = value as Record<string, unknown>;
        return getTextValue(record.__cdata ?? record['#text']);
    }

    return '';
}

function normalizeDescription(value: unknown): string {
    const html = getTextValue(value);

    return htmlToText(html, {
        wordwrap: false,
        selectors: [
            { selector: 'img', format: 'skip' },
            { selector: 'a', options: { ignoreHref: true } }
        ]
    }).trim();
}

async function main() {
    const response = await fetch(HABR_RSS_URL, {
        headers: {
            'User-Agent': 'mood-news/1.0'
        }
    });

    if (!response.ok) {
        throw new Error(
            `Failed to fetch RSS: ${response.status} ${response.statusText}`
        );
    }

    const xml = await response.text();
    
    const parser = new XMLParser({
        ignoreAttributes: false,
        cdataPropName: '__cdata',
        textNodeName: '#text',
        trimValues: true
    });

    const parsed = parser.parse(xml);
    const items = asArray<HabrRssItem>(parsed.rss?.channel?.item);

    let saved = 0;

    for (const item of items) {
        const sourceUrl = getTextValue(item.guid) || getTextValue(item.link);
        const title = getTextValue(item.title);
        const description = normalizeDescription(item.description);
        const pubDate = getTextValue(item.pubDate);

        if (!sourceUrl || !title || !description) {
            continue;
        }

        await prisma.article.upsert({
            where: {
                sourceUrl
            },
            update: {
                title,
                description,
                pubDate: pubDate ? new Date(pubDate) : new Date()
            },
            create: {
                title,
                description,
                sourceUrl,
                pubDate: pubDate ? new Date(pubDate) : new Date()
            }
        });

        saved += 1;
    }

    console.log(`Imported ${saved} articles from Habr RSS`);
}

main()
    .catch(error => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
