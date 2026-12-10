import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { isRecord, readJsonFile } from "../json.js";
import { fileEvidence, locator, termList } from "./common.js";
function topLevelFileNames(directory) {
    try {
        return readdirSync(directory, { withFileTypes: true })
            .filter((entry) => entry.isFile())
            .map((entry) => entry.name)
            .sort((a, b) => a.localeCompare(b));
    }
    catch {
        return [];
    }
}
function declaredScripts(projectRoot) {
    const manifestFile = path.join(projectRoot, 'package.json');
    if (!existsSync(manifestFile)) {
        return undefined;
    }
    try {
        const parsed = readJsonFile(manifestFile);
        if (isRecord(parsed) && isRecord(parsed['scripts'])) {
            return parsed['scripts'];
        }
        return undefined;
    }
    catch {
        return undefined;
    }
}
function matchesAny(haystack, substrings) {
    for (const substring of substrings) {
        if (haystack.includes(substring.toLowerCase())) {
            return true;
        }
    }
    return false;
}
function matchConfigFile(projectRoot, standard) {
    const substrings = termList(standard.parameters, 'structureCheckFileSubstrings');
    for (const name of topLevelFileNames(projectRoot)) {
        if (matchesAny(name.toLowerCase(), substrings)) {
            return { locator: name };
        }
    }
    return null;
}
function matchScript(projectRoot, standard) {
    const scripts = declaredScripts(projectRoot);
    if (scripts === undefined) {
        return null;
    }
    const substrings = termList(standard.parameters, 'structureCheckScriptSubstrings');
    for (const [name, command] of Object.entries(scripts)) {
        const haystack = typeof command === 'string' ? `${name} ${command}`.toLowerCase() : name.toLowerCase();
        if (matchesAny(haystack, substrings)) {
            return { locator: `package.json (script "${name}")` };
        }
    }
    return null;
}
/**
 * A project provides a repository structure check when its root contains a configuration file
 * whose name contains one of structureCheckFileSubstrings, or declares a script whose name or
 * command contains one of structureCheckScriptSubstrings.
 */
function detectStructureCheck(projectRoot, standard) {
    return matchConfigFile(projectRoot, standard) ?? matchScript(projectRoot, standard);
}
/** A step is declared when a line of the skill text names it. Headings count, prose counts. */
function declaresStep(ctx, parameter) {
    const terms = termList(ctx.standard.parameters, parameter);
    const lines = ctx.text.split(/\r?\n/);
    for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index] ?? '';
        const lower = line.toLowerCase();
        for (const term of terms) {
            if (term !== '' && lower.includes(term.toLowerCase())) {
                return { present: true, excerpt: `line ${String(index + 1)}: ${line.trim().slice(0, 70)}` };
            }
        }
    }
    return {
        present: false,
        excerpt: `no line names the step (expected one of: ${terms.join(', ')})`,
    };
}
function hybridStep(ctx, id, parameter) {
    const { present, excerpt } = declaresStep(ctx, parameter);
    if (present) {
        return {
            outcome: 'indeterminate',
            evidence: fileEvidence(ctx.file, `${excerpt}; whether the step does the work is a judgement`),
        };
    }
    return {
        outcome: 'non-compliant',
        evidence: fileEvidence(ctx.file, excerpt),
        finding: `The procedure does not declare the step required by ${id}.`,
    };
}
function structureCheckpoint(ctx, projectRoot) {
    if (projectRoot === null) {
        return {
            outcome: 'indeterminate',
            evidence: fileEvidence(ctx.file, 'no project root could be identified for the skill'),
            applicabilityBasis: 'applicability could not be evaluated: the skill is not inside an identifiable project root',
        };
    }
    const indicator = detectStructureCheck(projectRoot, ctx.standard);
    if (indicator === null) {
        return {
            outcome: 'not-applicable',
            applicabilityBasis: 'the project root provides no repository structure check by the declared rule',
            evidence: fileEvidence('.', 'no structure-check configuration or script found in the project root'),
        };
    }
    return {
        outcome: 'indeterminate',
        applicabilityBasis: `the project provides a repository structure check (${indicator.locator})`,
        evidence: fileEvidence(ctx.file, `project structure check detected at ${indicator.locator}; whether the procedure runs and reads it is a judgement`),
    };
}
function withoutDefinitionFile(locatedPath) {
    const findings = {};
    const missing = {
        outcome: 'non-compliant',
        evidence: fileEvidence(locatedPath, 'the skill definition file is missing'),
        finding: 'The skill definition file is missing, so the profile cannot be satisfied.',
    };
    for (const id of [
        'retro-outcome-reconstruction',
        'retro-applied-skills-inventory',
        'retro-closeout-report',
        'retro-structure-checkpoint',
    ]) {
        findings[id] = missing;
    }
    return findings;
}
export const checkSessionRetro = (target, standard) => {
    const root = target.projectRoot ?? target.baseDirectory;
    const loc = (candidate) => locator(root, candidate);
    const text = target.skill?.definitionText ?? null;
    if (text === null) {
        return withoutDefinitionFile(loc(target.path));
    }
    const ctx = { standard, file: loc(target.skill?.definitionFile ?? 'SKILL.md'), text };
    const findings = {};
    findings['retro-outcome-reconstruction'] = hybridStep(ctx, 'retro-outcome-reconstruction', 'outcomeStepTerms');
    findings['retro-applied-skills-inventory'] = hybridStep(ctx, 'retro-applied-skills-inventory', 'appliedSkillsTerms');
    findings['retro-closeout-report'] = hybridStep(ctx, 'retro-closeout-report', 'closeoutReportTerms');
    findings['retro-structure-checkpoint'] = structureCheckpoint(ctx, target.projectRoot);
    return findings;
};
