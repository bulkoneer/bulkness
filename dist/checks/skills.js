import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from "../standards.js";
import { extractHeadings, extractRelativeLinks, fileEvidence, findHostPaths, headingMatches, locator, numberParameter, pathExists, stringParameter, termList, } from "./common.js";
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function numParam(standard, key, fallback) {
    return numberParameter(standard.parameters, key, fallback);
}
function strParam(standard, key, fallback) {
    return stringParameter(standard.parameters, key, fallback);
}
function missingDefinition(standard, directory, loc) {
    const findings = {};
    const fileName = strParam(standard, 'skillFileName', 'SKILL.md');
    findings['skill-file-present'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(loc(directory), `no ${fileName} at the top level`),
        finding: 'The skill directory does not contain the skill definition file named by the standard.',
    };
    const missing = {
        outcome: 'non-compliant',
        evidence: fileEvidence(loc(directory), 'the skill definition file is missing'),
        finding: 'The skill definition file is missing, so this requirement cannot be satisfied.',
    };
    for (const id of [
        'skill-identity-fields',
        'skill-name-matches-directory',
        'skill-description-bounds',
        'skill-procedure-structure',
        'skill-result-declared',
        'skill-context-budget',
        'skill-no-host-paths',
    ]) {
        findings[id] = missing;
    }
    findings['skill-references-resolve'] = {
        outcome: 'not-applicable',
        applicabilityBasis: 'the skill definition file is missing, so it references no local paths',
    };
    return findings;
}
function identityMissing(ctx, findings) {
    const { frontmatter, file } = ctx;
    findings['skill-identity-fields'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(file, frontmatter === null
            ? 'no metadata block at the start of the file'
            : 'metadata block lacks a non-empty name or description'),
        finding: 'The skill does not declare both a name and a description.',
    };
    findings['skill-name-matches-directory'] = {
        outcome: 'not-applicable',
        applicabilityBasis: 'no declared name to compare; the finding belongs to skill-identity-fields',
    };
    findings['skill-description-bounds'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(file, 'no description field'),
        finding: 'The description is missing, so its bounds cannot be checked.',
    };
}
function checkNameMatch(ctx, findings, name) {
    if (name === ctx.directoryName) {
        findings['skill-name-matches-directory'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `declared name "${name}"`),
        };
        return;
    }
    findings['skill-name-matches-directory'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, `declared name "${name}" against directory "${ctx.directoryName}"`),
        finding: `The declared name "${name}" does not match the directory "${ctx.directoryName}".`,
    };
}
function checkDescriptionBounds(ctx, findings, description) {
    const minChars = numParam(ctx.standard, 'minDescriptionChars', 20);
    const maxChars = numParam(ctx.standard, 'maxDescriptionChars', 1024);
    const length = description.length;
    if (length >= minChars && length <= maxChars) {
        findings['skill-description-bounds'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `description length ${String(length)}`),
        };
        return;
    }
    findings['skill-description-bounds'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, `description length ${String(length)}, allowed ${String(minChars)}..${String(maxChars)}`),
        finding: `The description is ${String(length)} characters; the standard declares ${String(minChars)}..${String(maxChars)}.`,
    };
}
function checkIdentity(ctx, findings) {
    const rawName = ctx.frontmatter?.['name'];
    const rawDescription = ctx.frontmatter?.['description'];
    const name = typeof rawName === 'string' ? rawName : '';
    const description = typeof rawDescription === 'string' ? rawDescription : '';
    const hasIdentity = ctx.frontmatter !== null && name.trim() !== '' && description.trim() !== '';
    if (!hasIdentity) {
        identityMissing(ctx, findings);
        return;
    }
    findings['skill-identity-fields'] = {
        outcome: 'compliant',
        evidence: fileEvidence(ctx.file, 'metadata block declares name and description'),
    };
    checkNameMatch(ctx, findings, name);
    checkDescriptionBounds(ctx, findings, description);
}
function checkProcedure(ctx, findings) {
    const minLines = numParam(ctx.standard, 'minProcedureBodyLines', 5);
    const headings = extractHeadings(ctx.text).filter((heading) => heading.text !== (ctx.frontmatter?.['name'] ?? ''));
    const bodyLines = ctx.body
        .split(/\r?\n/)
        .filter((line) => line.trim() !== '' && !line.trim().startsWith('#'));
    if (headings.length >= 1 && bodyLines.length >= minLines) {
        findings['skill-procedure-structure'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `${String(headings.length)} sections, ${String(bodyLines.length)} content lines`),
        };
        return;
    }
    findings['skill-procedure-structure'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, `${String(headings.length)} headings, ${String(bodyLines.length)} content lines, required at least 1 heading and ${String(minLines)} lines`),
        finding: 'The body is not an ordered procedure: it lacks sections or enough content lines.',
    };
}
function checkResultDeclared(ctx, findings) {
    const terms = termList(ctx.standard.parameters, 'resultHeadingTerms');
    const resultHeading = headingMatches(extractHeadings(ctx.text), terms);
    if (resultHeading !== null) {
        findings['skill-result-declared'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `result section "${resultHeading.text}" at line ${String(resultHeading.line)}`),
        };
        return;
    }
    findings['skill-result-declared'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, `no heading matching ${terms.join(', ')}`),
        finding: 'The skill does not declare the result it produces in a recognisable section.',
    };
}
function checkPortability(ctx, findings) {
    const hostPaths = findHostPaths(ctx.text);
    if (hostPaths.length === 0) {
        findings['skill-no-host-paths'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, 'no absolute host or user-home paths'),
        };
    }
    else {
        findings['skill-no-host-paths'] = {
            outcome: 'non-compliant',
            evidence: fileEvidence(ctx.file, `line ${String(hostPaths[0]?.line ?? 1)}: ${hostPaths[0]?.excerpt ?? ''}`),
            finding: `The skill hard-codes a machine-specific location (${String(hostPaths.length)} occurrence(s)).`,
        };
    }
    const maxBytes = numParam(ctx.standard, 'maxSkillFileBytes', 32768);
    const bytes = Buffer.byteLength(readFileSync(ctx.absoluteFile), 'utf8');
    if (bytes <= maxBytes) {
        findings['skill-context-budget'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `${String(bytes)} bytes, limit ${String(maxBytes)}`),
        };
        return;
    }
    findings['skill-context-budget'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, `${String(bytes)} bytes, limit ${String(maxBytes)}`),
        finding: `The skill file is ${String(bytes)} bytes; the declared budget is ${String(maxBytes)}.`,
    };
}
function checkReferences(ctx, findings) {
    const links = extractRelativeLinks(ctx.text);
    if (links.length === 0) {
        findings['skill-references-resolve'] = {
            outcome: 'not-applicable',
            applicabilityBasis: 'the skill body references no local paths',
        };
        return;
    }
    const broken = links.filter((link) => !pathExists(ctx.directory, link.href));
    if (broken.length === 0) {
        findings['skill-references-resolve'] = {
            outcome: 'compliant',
            evidence: fileEvidence(ctx.file, `${String(links.length)} local reference(s) all resolve inside the skill or project`),
        };
        return;
    }
    findings['skill-references-resolve'] = {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, broken.map((link) => `line ${String(link.line)}: ${link.href}`).join('; ')),
        finding: `${String(broken.length)} referenced local path(s) do not resolve: ${broken.map((link) => link.href).join(', ')}.`,
    };
}
export const checkSkillsGeneral = (target, standard) => {
    const directory = target.kind === 'skill-directory' ? target.path : target.baseDirectory;
    const directoryName = path.basename(directory);
    const root = target.projectRoot ?? path.dirname(directory);
    const loc = (candidate) => locator(root, candidate);
    const findings = {};
    if (KEBAB.test(directoryName)) {
        findings['skill-directory-name'] = {
            outcome: 'compliant',
            evidence: fileEvidence(loc(directory), `directory name "${directoryName}"`),
        };
    }
    else {
        findings['skill-directory-name'] = {
            outcome: 'non-compliant',
            evidence: fileEvidence(loc(directory), `directory name "${directoryName}"`),
            finding: `The skill directory name "${directoryName}" is not a kebab-case identifier.`,
        };
    }
    const absoluteFile = target.skill?.definitionFile ?? null;
    const text = target.skill?.definitionText ?? null;
    if (absoluteFile === null || text === null) {
        return { ...findings, ...missingDefinition(standard, directory, loc) };
    }
    const parsed = parseFrontmatter(text);
    const ctx = {
        standard,
        directory,
        directoryName,
        loc,
        absoluteFile,
        file: loc(absoluteFile),
        text,
        frontmatter: parsed.frontmatter,
        body: parsed.body,
    };
    findings['skill-file-present'] = {
        outcome: 'compliant',
        evidence: fileEvidence(ctx.file, `skill definition file present at ${ctx.file}`),
    };
    checkIdentity(ctx, findings);
    checkProcedure(ctx, findings);
    checkResultDeclared(ctx, findings);
    checkPortability(ctx, findings);
    checkReferences(ctx, findings);
    return findings;
};
