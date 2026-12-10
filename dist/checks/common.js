import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
const IGNORED_DIRECTORIES = new Set(['.git', 'node_modules', 'dist', '.artifacts', '.pi']);
export function splitLines(text) {
    return text.split(/\r?\n/);
}
function isFence(line) {
    return line.trim().startsWith('```');
}
function parseHeading(line) {
    let level = 0;
    while (level < line.length && line[level] === '#') {
        level += 1;
    }
    if (level === 0 || level > 6) {
        return null;
    }
    const rest = line.slice(level);
    if (!rest.startsWith(' ')) {
        return null;
    }
    const text = rest.trim();
    return text === '' ? null : { level, text };
}
/** ATX headings outside fenced code blocks. */
export function extractHeadings(text) {
    const headings = [];
    let fenced = false;
    splitLines(text).forEach((line, index) => {
        if (isFence(line)) {
            fenced = !fenced;
            return;
        }
        if (fenced) {
            return;
        }
        const heading = parseHeading(line);
        if (heading !== null) {
            headings.push({ level: heading.level, text: heading.text, line: index + 1 });
        }
    });
    return headings;
}
function isExternalOrAnchor(href) {
    return href === '' || href.startsWith('#') || /^[a-z][a-z+.-]*:/i.test(href);
}
function htmlHrefTargets(line) {
    const targets = [];
    let from = 0;
    for (;;) {
        const at = line.toLowerCase().indexOf('href=', from);
        if (at < 0) {
            return targets;
        }
        const quote = line[at + 5];
        if (quote !== '"' && quote !== "'") {
            from = at + 5;
            continue;
        }
        const end = line.indexOf(quote, at + 6);
        if (end < 0) {
            return targets;
        }
        targets.push(line.slice(at + 6, end));
        from = end + 1;
    }
}
function linkTargets(line) {
    const targets = [];
    let from = 0;
    for (;;) {
        const open = line.indexOf('[', from);
        const close = open < 0 ? -1 : line.indexOf(']', open + 1);
        if (close < 0) {
            return targets;
        }
        if (line[close + 1] !== '(') {
            from = close + 1;
            continue;
        }
        const end = line.indexOf(')', close + 2);
        if (end < 0) {
            return targets;
        }
        targets.push(line.slice(close + 2, end));
        from = end + 1;
    }
}
/** Relative markdown links and relative HTML `href` attributes, ignoring anchors and external URLs. */
export function extractRelativeLinks(text) {
    const links = [];
    let fenced = false;
    splitLines(text).forEach((line, index) => {
        if (isFence(line)) {
            fenced = !fenced;
            return;
        }
        if (fenced) {
            return;
        }
        for (const target of [...linkTargets(line), ...htmlHrefTargets(line)]) {
            const href = target.split('#')[0] ?? '';
            if (isExternalOrAnchor(href)) {
                continue;
            }
            links.push({ href, line: index + 1 });
        }
    });
    return links;
}
const HOST_PATH_PATTERNS = [
    /(^|[\s`'"(])\/(?:home|Users|mnt|media|srv|opt|var|tmp|root)\/[^\s`'"),]+/,
    /(^|[\s`'"(])[A-Za-z]:\\(?:Users|home)\\[^\s`'"(,]+/,
    /(^|[\s`'"(])\\\\[A-Za-z0-9_.-]+\\[^\s`'"(,]+/,
    /(^|[\s`'"(])~\/[^\s`'"(,]+/,
];
export function findHostPaths(text) {
    const hits = [];
    splitLines(text).forEach((line, index) => {
        if (isFence(line)) {
            return;
        }
        for (const pattern of HOST_PATH_PATTERNS) {
            const match = pattern.exec(line);
            if (match !== null) {
                hits.push({ line: index + 1, excerpt: match[0].trim().slice(0, 60) });
                return;
            }
        }
    });
    return hits;
}
const SECRET_PATTERNS = [
    { pattern: /\b(?:sk|pk|api|secret|token|key)[-_][a-z0-9]{12,}\b/i, label: 'api-key-like token' },
    { pattern: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/, label: 'GitHub token' },
    { pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/, label: 'Slack token' },
    { pattern: /\bAKIA[0-9A-Z]{16}\b/, label: 'access key id' },
    { pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, label: 'private key block' },
    { pattern: /\bBearer\s+[A-Za-z0-9._-]{16,}/, label: 'bearer token' },
    { pattern: /\bpassword[ \t]*[:=][ \t]*\S{6,}/i, label: 'password assignment' },
];
/** Locations only: the matched secret itself is never reported. */
export function findSecrets(text) {
    const hits = [];
    splitLines(text).forEach((line, index) => {
        for (const { pattern, label } of SECRET_PATTERNS) {
            if (pattern.test(line)) {
                hits.push({ line: index + 1, label });
                return;
            }
        }
    });
    return hits;
}
function blockKey(block) {
    for (const line of block) {
        if (line.trim() === '') {
            return null;
        }
    }
    return block.join('\n');
}
/** Repeated identical blocks of `blockLines` or more consecutive non-empty lines. */
export function findDuplicateBlocks(lines, blockLines) {
    const seen = new Set();
    const repeats = [];
    for (let start = 0; start + blockLines <= lines.length; start += 1) {
        const key = blockKey(lines.slice(start, start + blockLines));
        if (key === null) {
            continue;
        }
        if (seen.has(key)) {
            repeats.push({ line: start + 1, blockLines });
            continue;
        }
        seen.add(key);
    }
    return repeats;
}
export function termList(parameters, key) {
    const raw = parameters?.[key];
    if (typeof raw !== 'string') {
        return [];
    }
    return raw
        .split(',')
        .map((term) => term.trim())
        .filter((term) => term !== '');
}
export function numberParameter(parameters, key, fallback) {
    const raw = parameters?.[key];
    return typeof raw === 'number' && Number.isFinite(raw) ? raw : fallback;
}
export function stringParameter(parameters, key, fallback) {
    const raw = parameters?.[key];
    return typeof raw === 'string' && raw !== '' ? raw : fallback;
}
export function headingMatches(headings, terms) {
    for (const heading of headings) {
        const lower = heading.text.toLowerCase();
        for (const term of terms) {
            if (term !== '' && lower.includes(term.toLowerCase())) {
                return heading;
            }
        }
    }
    return null;
}
export function fileEvidence(where, detail) {
    return [{ kind: 'file', locator: where, detail }];
}
/**
 * Report a location relative to the project root. Absolute host paths are kept only when the
 * file lies outside the root, so that audit output does not leak local directory layouts.
 */
export function locator(baseDirectory, absolute) {
    const relative = path.relative(baseDirectory, absolute);
    if (relative === '') {
        return '.';
    }
    return relative.startsWith('..') ? absolute : relative;
}
export function pathExists(baseDirectory, relative) {
    return existsSync(path.resolve(baseDirectory, relative));
}
/** List files under a directory, relative to it, skipping generated and tool directories. */
export function listFiles(directory, limit = 5000) {
    const found = [];
    const walk = (current, prefix) => {
        if (found.length >= limit) {
            return;
        }
        for (const entry of readdirSync(current, { withFileTypes: true })) {
            if (IGNORED_DIRECTORIES.has(entry.name)) {
                continue;
            }
            const relative = `${prefix}${entry.name}`;
            const absolute = path.join(current, entry.name);
            if (entry.isDirectory()) {
                walk(absolute, `${relative}/`);
                continue;
            }
            if (statSync(absolute).isFile()) {
                found.push(relative);
            }
        }
    };
    if (existsSync(directory)) {
        walk(directory, '');
    }
    return found.sort((a, b) => a.localeCompare(b));
}
