import fs from 'fs';
import path from 'path';

const input = 'source.html';
const resultsDir = 'results';
const output = path.join(resultsDir, 'next-page.csv');

export function extractNextPageLink() {
    const raw = fs.readFileSync(input, 'utf-8');

    fs.mkdirSync(resultsDir, {recursive: true});

    const linkRegex = /href="([^"]*?start=(\d+)[^"]*)"/gi;
    let candidates: { url: string; start: number }[] = [];

    let match;
    while ((match = linkRegex.exec(raw)) !== null) {
        let href = match[1];
        let startStr = match[2];

        href = href.replace(/&amp;/g, '&');

        const start = parseInt(startStr, 10);
        if (!isNaN(start) && start > 0) {
            candidates.push({url: href, start});
        }
    }

    candidates.sort((a, b) => a.start - b.start);

    const nextUrl = candidates.length > 0 ? candidates[0].url : null;

    const csvContent =
        'next_page_url\n' +
        (nextUrl ?? 'Not found') + '\n';

    fs.writeFileSync(output, csvContent, 'utf-8');

    console.log('Next page URL:');
    console.log(nextUrl || 'Not found');
    console.log(`Results saved to: ${output}`);
}