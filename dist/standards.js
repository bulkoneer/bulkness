import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { isRecord, isSchema, readJsonFile } from "./json.js";
export const SKILL_FILE_NAME = 'SKILL.md';
export const INSTRUCTION_FILE_NAME = 'AGENTS.md';
const IGNORED_DIRECTORIES = new Set(['.git', 'node_modules', 'dist', '.artifacts', '.pi']);
export class StandardLoadError extends Error {
}
/** Root of the installed package: works from src/ during development and from dist/ when installed. */
export function packageRoot() {
    return path.resolve(fileURLToPath(new URL('..', import.meta.url)));
}
export function standardsRoot() {
    return path.join(packageRoot(), 'standards');
}
function isManifest(value) {
    return (isRecord(value) &&
        typeof value['id'] === 'string' &&
        typeof value['version'] === 'string' &&
        Array.isArray(value['requirements']));
}
let manifestValidator = null;
function compiledManifestValidator() {
    if (manifestValidator === null) {
        const schema = readJsonFile(path.join(standardsRoot(), 'schemas', 'standard-manifest.schema.json'));
        if (!isSchema(schema)) {
            throw new StandardLoadError('the standard manifest schema is not an object');
        }
        const ajv = new Ajv2020({ allErrors: true, strict: false });
        manifestValidator = ajv.compile(schema);
    }
    return manifestValidator;
}
export function validateManifest(manifest, where) {
    const validate = compiledManifestValidator();
    if (!validate(manifest)) {
        const details = (validate.errors ?? [])
            .slice(0, 6)
            .map((error) => `${error.instancePath || '/'} ${error.message ?? ''}`.trim())
            .join('; ');
        throw new StandardLoadError(`${where}: manifest does not satisfy the standard schema: ${details}`);
    }
    if (!isManifest(manifest)) {
        throw new StandardLoadError(`${where}: manifest is missing its identity fields`);
    }
    return manifest;
}
function sortedDirectories(directory) {
    return readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
}
function walkStandardDirectories(root) {
    const found = [];
    const walk = (current) => {
        for (const entry of sortedDirectories(current)) {
            if (!entry.isDirectory()) {
                continue;
            }
            if (entry.name === 'schemas' || IGNORED_DIRECTORIES.has(entry.name)) {
                continue;
            }
            const child = path.join(current, entry.name);
            if (existsSync(path.join(child, 'manifest.json'))) {
                found.push(child);
            }
            walk(child);
        }
    };
    walk(root);
    return found;
}
function compareStandards(a, b) {
    if (a.manifest.family !== b.manifest.family) {
        return a.manifest.family.localeCompare(b.manifest.family);
    }
    if (a.manifest.level !== b.manifest.level) {
        return a.manifest.level === 'general' ? -1 : 1;
    }
    return a.manifest.id.localeCompare(b.manifest.id);
}
export function loadStandards(root = standardsRoot()) {
    if (!existsSync(root)) {
        throw new StandardLoadError(`standards directory not found at ${root}`);
    }
    const definitions = [];
    for (const directory of walkStandardDirectories(root)) {
        const manifestFile = path.join(directory, 'manifest.json');
        const manifest = validateManifest(readJsonFile(manifestFile), manifestFile);
        definitions.push({
            manifest,
            directory,
            packagePath: path.relative(packageRoot(), directory).split(path.sep).join('/'),
        });
    }
    return definitions.sort(compareStandards);
}
function hashFile(file) {
    return createHash('sha256').update(readFileSync(file)).digest('hex');
}
function fingerprintFile(file) {
    return `sha256:${hashFile(file)}`;
}
function fingerprintDirectory(directory) {
    const entries = [];
    const walk = (current, prefix) => {
        for (const entry of sortedDirectories(current)) {
            const absolute = path.join(current, entry.name);
            if (entry.isDirectory()) {
                if (!IGNORED_DIRECTORIES.has(entry.name)) {
                    walk(absolute, `${prefix}${entry.name}/`);
                }
                continue;
            }
            if (statSync(absolute).isFile()) {
                entries.push(`${prefix}${entry.name}\u0000${hashFile(absolute)}`);
            }
        }
    };
    walk(directory, '');
    const joined = entries.toSorted((a, b) => a.localeCompare(b)).join('\n');
    return `sha256:${createHash('sha256').update(joined).digest('hex')}`;
}
function findProjectRoot(start) {
    let current = start;
    for (;;) {
        if (existsSync(path.join(current, 'package.json')) ||
            existsSync(path.join(current, INSTRUCTION_FILE_NAME)) ||
            existsSync(path.join(current, '.git'))) {
            return current;
        }
        const parent = path.dirname(current);
        if (parent === current) {
            return null;
        }
        current = parent;
    }
}
/** Parse a leading `---` metadata block of simple `key: value` lines. */
export function parseFrontmatter(text) {
    const lines = text.split(/\r?\n/);
    if (lines[0]?.trim() !== '---') {
        return { frontmatter: null, body: text };
    }
    const frontmatter = {};
    for (let index = 1; index < lines.length; index += 1) {
        const line = lines[index] ?? '';
        if (line.trim() === '---') {
            return { frontmatter, body: lines.slice(index + 1).join('\n') };
        }
        const match = /^([A-Za-z][A-Za-z0-9_-]*):(.*)$/.exec(line);
        if (match?.[1] !== undefined && match[2] !== undefined) {
            frontmatter[match[1]] = match[2].trim().replace(/^["']|["']$/g, '');
            continue;
        }
        if (line.trim() !== '' && !line.startsWith(' ')) {
            return { frontmatter: null, body: text };
        }
    }
    return { frontmatter: null, body: text };
}
function skillTarget(directory) {
    const definitionFile = path.join(directory, SKILL_FILE_NAME);
    const name = path.basename(directory);
    if (!existsSync(definitionFile)) {
        return { directory, name, definitionFile: null, definitionText: null, frontmatter: null };
    }
    const definitionText = readFileSync(definitionFile, 'utf8');
    return {
        directory,
        name,
        definitionFile,
        definitionText,
        frontmatter: parseFrontmatter(definitionText).frontmatter,
    };
}
function instructionTarget(file) {
    const text = readFileSync(file, 'utf8');
    return { file, text, lines: text.split(/\r?\n/) };
}
function targetKind(isDirectory, skill, absolute) {
    if (isDirectory) {
        return skill !== null ? 'skill-directory' : 'project-root';
    }
    if (path.basename(absolute) === INSTRUCTION_FILE_NAME) {
        return 'agents-md-file';
    }
    return 'unknown';
}
function instructionFor(absolute, isDirectory) {
    if (!isDirectory) {
        if (path.basename(absolute) === INSTRUCTION_FILE_NAME) {
            return instructionTarget(absolute);
        }
        return null;
    }
    const rootFile = path.join(absolute, INSTRUCTION_FILE_NAME);
    if (existsSync(rootFile)) {
        return instructionTarget(rootFile);
    }
    return null;
}
export function resolveTarget(input) {
    const absolute = path.resolve(input);
    if (!existsSync(absolute)) {
        throw new StandardLoadError(`target does not exist: ${input}`);
    }
    const isDirectory = statSync(absolute).isDirectory();
    const base = isDirectory ? absolute : path.dirname(absolute);
    const skill = isDirectory && existsSync(path.join(absolute, SKILL_FILE_NAME)) ? skillTarget(absolute) : null;
    return {
        kind: targetKind(isDirectory, skill, absolute),
        input,
        path: absolute,
        baseDirectory: base,
        projectRoot: findProjectRoot(base),
        fingerprint: isDirectory ? fingerprintDirectory(absolute) : fingerprintFile(absolute),
        skill,
        instructionFile: instructionFor(absolute, isDirectory),
    };
}
function matchedPattern(haystack, patterns) {
    const lower = haystack.toLowerCase();
    for (const pattern of patterns) {
        if (lower.includes(pattern.toLowerCase())) {
            return pattern;
        }
    }
    return null;
}
function appliesByDirectoryKind(standard, target) {
    const kind = standard.manifest.applicability.match.kind;
    if (kind === 'skill-directory') {
        if (target.kind === 'skill-directory') {
            return { applies: true, basis: 'target is a skill directory' };
        }
        return { applies: false, basis: 'target is not a skill directory' };
    }
    if (kind === 'file-name') {
        if (target.kind === 'agents-md-file') {
            return { applies: true, basis: 'target is an instruction file' };
        }
        if (target.kind === 'project-root' && target.instructionFile !== null) {
            return { applies: true, basis: 'target project root contains an instruction file' };
        }
        return { applies: false, basis: 'target has no instruction file named in the standard' };
    }
    return null;
}
function appliesByPurpose(standard, target) {
    if (target.kind !== 'skill-directory' || target.skill === null) {
        return { applies: false, basis: 'profile applies to skill directories only' };
    }
    const description = target.skill.frontmatter?.['description'] ?? '';
    const patterns = standard.manifest.applicability.match.patterns ?? [];
    const hit = matchedPattern(`${target.skill.name} ${description}`, patterns);
    if (hit === null) {
        return { applies: false, basis: 'skill name and stated purpose match no profile term' };
    }
    return { applies: true, basis: `skill name or stated purpose contains "${hit}"` };
}
export function standardApplies(standard, target) {
    const byKind = appliesByDirectoryKind(standard, target);
    if (byKind !== null) {
        return byKind;
    }
    return appliesByPurpose(standard, target);
}
export function selectStandards(target, standards) {
    return standards.filter((standard) => standardApplies(standard, target).applies);
}
export function findStandard(id, standards) {
    return standards.find((standard) => standard.manifest.id === id);
}
