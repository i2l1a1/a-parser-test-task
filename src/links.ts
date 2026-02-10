import * as fs from 'fs';
import * as path from 'path';

const inputPath = 'source.html';
const resultsDir = 'results';
const resultsCsvPath = path.join(resultsDir, 'results.csv');

function unescape(s: string): string {
    s = s.replace(/&lt;/g, '<');
    s = s.replace(/&gt;/g, '>');
    s = s.replace(/&amp;/g, '&');
    s = s.replace(/&quot;/g, '"');
    s = s.replace(/&#39;/g, "'");
    s = s.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    s = s.replace(/\\x([0-9a-fA-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    s = s.replace(/\\n/g, '\n');
    s = s.replace(/\\"/g, '"');
    s = s.replace(/\\\\/g, '\\');
    return s;
}

export function extractSearchResults() {
    const content = fs.readFileSync(inputPath, 'utf-8');

    const lineRe = /<td class="line-content">(.*?)<\/td>/gs;
    const lines: string[] = [];
    let match;
    while ((match = lineRe.exec(content)) !== null) {
        lines.push(match[1]);
    }
    let fullCode = lines.join('');

    fullCode = unescape(fullCode);

    fs.mkdirSync(resultsDir, {recursive: true});

    const resultRe = /"(https?:\/\/[^"]+)"\s*,\s*null\s*,\s*null\s*,\s*null\s*,\s*null\s*,\s*\[[\s\S]*?\["([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"data:image[^"]+"\]/gs;
    const results: { url: string; anchor: string; snippet: string }[] = [];
    while ((match = resultRe.exec(fullCode)) !== null) {
        const url = match[1];
        const anchor = match[2];
        const snippet = match[3];
        results.push({url, anchor, snippet});
    }

    let csv = 'URL,Anchor,Snippet\n';
    results.forEach(r => {
        csv += `"${r.url}","${r.anchor}","${r.snippet}"\n`;
    });
    fs.writeFileSync(resultsCsvPath, csv, 'utf-8');

    console.log(`Total results: ${results.length}`);
    console.log(`Results saved to: ${resultsCsvPath}`);
}
