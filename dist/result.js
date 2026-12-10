import path from 'node:path';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { isSchema, readJsonFile } from "./json.js";
import { standardsRoot } from "./standards.js";
export class ResultValidationError extends Error {
}
let resultValidator = null;
function compiledResultValidator() {
    if (resultValidator === null) {
        const schema = readJsonFile(path.join(standardsRoot(), 'schemas', 'check-result.schema.json'));
        if (!isSchema(schema)) {
            throw new ResultValidationError('the check result schema is not an object');
        }
        const ajv = new Ajv2020({ allErrors: true, strict: false });
        resultValidator = ajv.compile(schema);
    }
    return resultValidator;
}
export function validateCheckResult(result) {
    const validate = compiledResultValidator();
    if (!validate(result)) {
        const details = (validate.errors ?? [])
            .slice(0, 8)
            .map((error) => `${error.instancePath || '/'} ${error.message ?? ''}`.trim())
            .join('; ');
        throw new ResultValidationError(`check result does not satisfy the result schema: ${details}`);
    }
}
function guidePath(standard, outcome) {
    const artifact = outcome === 'non-compliant'
        ? standard.manifest.artifacts.remediation
        : standard.manifest.artifacts.audit;
    return `${standard.packagePath}/${artifact ?? standard.manifest.artifacts.audit}`;
}
function fromCodeFinding(standard, requirement, finding) {
    const base = {
        id: requirement.id,
        level: requirement.level,
        class: requirement.class,
        applicability: requirement.applicability,
        outcome: finding.outcome,
        performedBy: finding.outcome === 'indeterminate' ? 'agent' : 'code',
        evidence: finding.evidence ?? [],
    };
    if (finding.applicabilityBasis !== undefined) {
        base.applicabilityBasis = finding.applicabilityBasis;
    }
    if (finding.finding !== undefined) {
        base.finding = finding.finding;
    }
    if (finding.outcome === 'non-compliant' || finding.outcome === 'indeterminate') {
        base.remediation = requirement.remediation;
    }
    if (finding.outcome === 'indeterminate') {
        base.guide = guidePath(standard, 'audit');
    }
    return base;
}
function leftToAgent(standard, requirement) {
    const result = {
        id: requirement.id,
        level: requirement.level,
        class: requirement.class,
        applicability: requirement.applicability,
        outcome: 'indeterminate',
        performedBy: 'agent',
        evidence: [],
        finding: 'The tool does not judge this requirement; an agent must resolve it from the standard text.',
        remediation: requirement.remediation,
        guide: guidePath(standard, 'audit'),
    };
    if (requirement.applicability === 'conditional') {
        result.applicabilityBasis = `applicability is decided by the auditor: ${requirement.appliesWhen ?? 'condition not declared'}`;
    }
    return result;
}
function summaryOf(requirements) {
    return {
        compliant: requirements.filter((item) => item.outcome === 'compliant').length,
        nonCompliant: requirements.filter((item) => item.outcome === 'non-compliant').length,
        notApplicable: requirements.filter((item) => item.outcome === 'not-applicable').length,
        indeterminate: requirements.filter((item) => item.outcome === 'indeterminate').length,
    };
}
const RESULT_NOTES = [
    'Deterministic requirements were evaluated by the tool.',
    'Requirements with outcome "indeterminate" and performedBy "agent" need judgement: read the guide named by the guide field.',
    'Absence of evidence is recorded as indeterminate, never as compliant.',
];
export function buildCheckResult(standard, target, codeFindings, productVersion, generatedAt) {
    const requirements = standard.manifest.requirements.map((requirement) => {
        const finding = codeFindings[requirement.id];
        if (finding !== undefined) {
            return fromCodeFinding(standard, requirement, finding);
        }
        return leftToAgent(standard, requirement);
    });
    const result = {
        schemaVersion: '1',
        product: { name: 'bulkness', version: productVersion },
        standard: {
            id: standard.manifest.id,
            version: standard.manifest.version,
            maturity: standard.manifest.maturity,
            level: standard.manifest.level,
            extends: standard.manifest.extends,
        },
        target: { path: target.input, kind: target.kind, fingerprint: target.fingerprint },
        summary: summaryOf(requirements),
        requirements,
        notes: RESULT_NOTES,
    };
    if (generatedAt !== null) {
        result.generatedAt = generatedAt;
    }
    validateCheckResult(result);
    return result;
}
