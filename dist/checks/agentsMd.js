import { readFileSync } from 'node:fs';
import path from 'node:path';
import { INSTRUCTION_FILE_NAME } from "../standards.js";
import { extractHeadings, extractRelativeLinks, fileEvidence, findDuplicateBlocks, findHostPaths, findSecrets, listFiles, locator, numberParameter, pathExists, stringParameter, termList, } from "./common.js";
const NOT_AUDITED = [
    'agents-md-heading-structure',
    'agents-md-context-budget',
    'agents-md-relative-links-resolve',
    'agents-md-no-secrets',
    'agents-md-no-host-paths',
    'agents-md-no-duplicated-blocks',
    'agents-md-nested-scope-declared',
];
function readInstruction(target) {
    if (target.instructionFile === null) {
        return null;
    }
    return {
        file: target.instructionFile.file,
        text: target.instructionFile.text,
        base: path.dirname(target.instructionFile.file),
    };
}
function checkHeadings(ctx, findings) {
    const headings = extractHeadings(ctx.text);
    const topLevel = headings.filter((heading) => heading.level === 1);
    const problems = [];
    if (topLevel.length !== 1) {
        problems.push(`${String(topLevel.length)} top-level heading(s), expected exactly 1`);
    }
    if (headings.length > 0 && headings[0]?.level !== 1) {
        problems.push('the first heading is not the document title');
    }
    problems.push(...skippedLevels(headings));
    if (problems.length === 0) {
        findings['agents-md-heading-structure'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `${String(headings.length)} headings, one title, no skipped levels`),
        };
        return;
    }
    findings['agents-md-heading-structure'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, problems.join('; ')),
        finding: 'The document outline does not have one title with consecutive heading levels.',
    };
}
function skippedLevels(headings) {
    const problems = [];
    let previousLevel = 0;
    for (const heading of headings) {
        if (previousLevel !== 0 && heading.level > previousLevel + 1) {
            problems.push(`line ${String(heading.line)}: level ${String(previousLevel)} to ${String(heading.level)}`);
        }
        previousLevel = heading.level;
    }
    return problems;
}
function checkBudget(ctx, findings) {
    const maxLines = numberParameter(ctx.standard.parameters, 'maxAgentsMdLines', 400);
    const maxBytes = numberParameter(ctx.standard.parameters, 'maxAgentsMdBytes', 40000);
    const lines = ctx.text.split(/\r?\n/).length;
    const bytes = Buffer.byteLength(readFileSync(ctx.absoluteFile), 'utf8');
    const over = [];
    if (lines > maxLines) {
        over.push(`${String(lines)} lines, limit ${String(maxLines)}`);
    }
    if (bytes > maxBytes) {
        over.push(`${String(bytes)} bytes, limit ${String(maxBytes)}`);
    }
    if (over.length === 0) {
        findings['agents-md-context-budget'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `${String(lines)} lines, ${String(bytes)} bytes`),
        };
        return;
    }
    findings['agents-md-context-budget'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, over.join('; ')),
        finding: `The instruction file exceeds the declared context budget (${over.join('; ')}).`,
    };
}
function checkLinks(ctx, findings) {
    const links = extractRelativeLinks(ctx.text);
    if (links.length === 0) {
        findings['agents-md-relative-links-resolve'] = {
            outcome: 'not-applicable',
            applicabilityBasis: 'the file contains no relative links to project files',
        };
        return;
    }
    const broken = links.filter((link) => !pathExists(ctx.base, link.href));
    if (broken.length === 0) {
        findings['agents-md-relative-links-resolve'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `${String(links.length)} relative link(s) all resolve`),
        };
        return;
    }
    findings['agents-md-relative-links-resolve'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, broken.map((link) => `line ${String(link.line)}: ${link.href}`).join('; ')),
        finding: `${String(broken.length)} relative link(s) point at files that do not exist: ${broken
            .map((link) => link.href)
            .join(', ')}.`,
    };
}
function checkSecretsAndPaths(ctx, findings) {
    const secrets = findSecrets(ctx.text);
    if (secrets.length === 0) {
        findings['agents-md-no-secrets'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, 'no credential-shaped values'),
        };
    }
    else {
        findings['agents-md-no-secrets'] = {
            outcome: 'non-compliant',
            evidence: fileEvidence(ctx.file, secrets.map((hit) => `line ${String(hit.line)}: ${hit.label}`).join('; ')),
            finding: `The file contains ${String(secrets.length)} credential-shaped value(s); the values are not reported.`,
        };
    }
    const hostPaths = findHostPaths(ctx.text);
    if (hostPaths.length === 0) {
        findings['agents-md-no-host-paths'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, 'no absolute host or user-home paths'),
        };
        return;
    }
    findings['agents-md-no-host-paths'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, `line ${String(hostPaths[0]?.line ?? 1)}: ${hostPaths[0]?.excerpt ?? ''}`),
        finding: `The file contains ${String(hostPaths.length)} machine-specific path(s).`,
    };
}
function checkDuplicates(ctx, findings) {
    const blockLines = numberParameter(ctx.standard.parameters, 'duplicateBlockLines', 3);
    const duplicates = findDuplicateBlocks(ctx.text.split(/\r?\n/), blockLines);
    if (duplicates.length === 0) {
        findings['agents-md-no-duplicated-blocks'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `no repeated block of ${String(blockLines)}+ lines`),
        };
        return;
    }
    findings['agents-md-no-duplicated-blocks'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, duplicates.map((hit) => `repeat at line ${String(hit.line)}`).join('; ')),
        finding: `The file repeats an identical block of ${String(blockLines)} or more lines ${String(duplicates.length)} time(s).`,
    };
}
function lacksScopeStatement(file, terms) {
    let text;
    try {
        text = readFileSync(file, 'utf8');
    }
    catch {
        return true;
    }
    const lower = text.toLowerCase();
    return !terms.some((term) => term !== '' && lower.includes(term.toLowerCase()));
}
function checkNestedScope(ctx, findings) {
    const nested = listFiles(ctx.root)
        .filter((relative) => path.basename(relative) === ctx.fileName)
        .map((relative) => path.resolve(ctx.root, relative))
        .filter((absolute) => absolute !== path.resolve(ctx.absoluteFile));
    if (nested.length === 0) {
        findings['agents-md-nested-scope-declared'] = {
            outcome: 'not-applicable',
            applicabilityBasis: 'the project contains no nested instruction files',
        };
        return;
    }
    const terms = termList(ctx.standard.parameters, 'scopeStatementTerms');
    const undocumented = nested.filter((absolute) => lacksScopeStatement(absolute, terms));
    if (undocumented.length === 0) {
        findings['agents-md-nested-scope-declared'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `${String(nested.length)} nested instruction file(s), each contains a scope statement to verify`),
        };
        return;
    }
    findings['agents-md-nested-scope-declared'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, undocumented.map((absolute) => ctx.loc(absolute)).join('; ')),
        finding: `${String(undocumented.length)} nested instruction file(s) contain no scope statement.`,
    };
}
function absentInstructionFile(target, findings, fileName, loc) {
    findings['agents-md-file-present'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(loc(target.path), `no ${fileName} at the project root`),
        finding: `The project root has no ${fileName}.`,
    };
    const missing = {
        outcome: 'not-applicable',
        applicabilityBasis: `there is no ${fileName} to audit`,
    };
    for (const id of NOT_AUDITED) {
        findings[id] = missing;
    }
}
export const checkAgentsMdGeneral = (target, standard) => {
    const findings = {};
    const fileName = stringParameter(standard.parameters, 'agentsMdFileName', INSTRUCTION_FILE_NAME);
    const rootForLocator = target.projectRoot ??
        (target.kind === 'agents-md-file' ? path.dirname(target.path) : target.path);
    const loc = (candidate) => locator(rootForLocator, candidate);
    const instruction = readInstruction(target);
    if (target.kind === 'project-root' && instruction === null) {
        absentInstructionFile(target, findings, fileName, loc);
        return findings;
    }
    if (target.kind === 'agents-md-file') {
        findings['agents-md-file-present'] = {
            outcome: 'not-applicable',
            applicabilityBasis: 'the target is a single instruction file rather than a project root',
        };
    }
    else {
        findings['agents-md-file-present'] = {
            outcome: 'compliant',
            evidence: fileEvidence(loc(target.path), `${fileName} present at the project root`),
        };
    }
    if (instruction === null) {
        return findings;
    }
    const ctx = {
        standard,
        root: target.projectRoot ?? instruction.base,
        loc,
        absoluteFile: instruction.file,
        file: loc(instruction.file),
        text: instruction.text,
        base: instruction.base,
        fileName,
    };
    checkHeadings(ctx, findings);
    checkBudget(ctx, findings);
    checkLinks(ctx, findings);
    checkSecretsAndPaths(ctx, findings);
    checkDuplicates(ctx, findings);
    checkNestedScope(ctx, findings);
    return findings;
};
