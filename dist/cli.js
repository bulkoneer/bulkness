#!/usr/bin/env node
import path from 'node:path';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { emit, ExitCode, failEnvelope, okEnvelope } from "./envelope.js";
import { ArtifactError, agentGuide, standardText } from "./guide.js";
import { isRecord, readJsonFile } from "./json.js";
import { buildCheckResult, ResultValidationError } from "./result.js";
import { findStandard, loadStandards, resolveTarget, selectStandards, StandardLoadError, standardApplies, validateManifest, } from "./standards.js";
import { checkAgentsMdGeneral } from "./checks/agentsMd.js";
import { checkSessionRetro } from "./checks/sessionRetro.js";
import { checkSkillsGeneral } from "./checks/skills.js";
const CHECK_MODULES = {
    'skills/general': checkSkillsGeneral,
    'skills/session-retro': checkSessionRetro,
    'agents-md/general': checkAgentsMdGeneral,
};
const USAGE = `bulkness — agent standards toolkit

Usage:
  bulkness --version
  bulkness agent-guide [--json]
  bulkness standards list [--json]
  bulkness standards inspect <standard-id> [--json]
  bulkness standards audit-guide <standard-id> [--json]
  bulkness standards remediation-guide <standard-id> [--json]
  bulkness standards check [--standard <id>] [--target PATH] [--format json|text]
  bulkness standards validate [--target PATH] [--json]
  bulkness help

Checks are read-only. Bulkness does not contact a language model: requirements it cannot
judge are reported as indeterminate for an agent to resolve.`;
const ok = { exitCode: ExitCode.Ok };
const usageError = { exitCode: ExitCode.Usage };
function productVersion() {
    const file = path.resolve(fileURLToPath(new URL('../package.json', import.meta.url)));
    const parsed = readJsonFile(file);
    if (!isRecord(parsed) || typeof parsed['version'] !== 'string') {
        throw new ArtifactError(`the package manifest at ${file} declares no version`);
    }
    return parsed['version'];
}
function hasFlag(args, ...names) {
    return args.some((arg) => names.includes(arg));
}
function optionValue(args, name) {
    const index = args.indexOf(name);
    if (index >= 0) {
        return args[index + 1];
    }
    const inline = args.find((arg) => arg.startsWith(`${name}=`));
    return inline !== undefined ? inline.slice(name.length + 1) : undefined;
}
function wantsJson(args) {
    return hasFlag(args, '--json') || optionValue(args, '--format') === 'json';
}
function pad(text, width) {
    return text.length >= width ? text : `${text}${' '.repeat(width - text.length)}`;
}
function textOrJson(io, args, text, command, data) {
    if (wantsJson(args)) {
        emit(okEnvelope(command, data));
        return;
    }
    io.stdout(text.endsWith('\n') ? text : `${text}\n`);
}
function requirementLine(requirement) {
    const marks = [requirement.level];
    if (requirement.applicability === 'conditional') {
        marks.push('conditional');
    }
    const source = requirement.performedBy === 'code' ? 'tool' : 'agent';
    const detail = requirement.outcome === 'not-applicable'
        ? (requirement.applicabilityBasis ?? '')
        : (requirement.finding ?? requirement.evidence[0]?.detail ?? '');
    return `  ${pad(requirement.outcome, 15)}  ${requirement.id}  [${marks.join(', ')}] ${detail} (${source})`;
}
function agentWorkLine(result) {
    const agentWork = result.requirements.filter((item) => item.performedBy === 'agent');
    if (agentWork.length === 0) {
        return [];
    }
    return [
        `agent judgement required for: ${agentWork.map((item) => item.id).join(', ')}`,
        `guide: ${agentWork[0]?.guide ?? ''}`,
    ];
}
function renderCheck(result, version) {
    const header = `bulkness ${version} — ${result.standard.id} ${result.standard.version} (${result.standard.level}, ${result.standard.maturity})`;
    const counts = result.summary;
    const lines = [
        header,
        `target: ${result.target.path} (${result.target.kind})`,
        `fingerprint: ${result.target.fingerprint}`,
        ...result.requirements.map(requirementLine),
        `summary: ${String(counts.compliant)} compliant, ${String(counts.nonCompliant)} non-compliant, ${String(counts.notApplicable)} not-applicable, ${String(counts.indeterminate)} indeterminate`,
        ...agentWorkLine(result),
    ];
    return `${lines.join('\n')}\n`;
}
function runList(io, args, standards) {
    const rows = standards.map((standard) => ({
        id: standard.manifest.id,
        name: standard.manifest.name,
        level: standard.manifest.level,
        family: standard.manifest.family,
        version: standard.manifest.version,
        maturity: standard.manifest.maturity,
        extends: standard.manifest.extends,
        requirements: standard.manifest.requirements.length,
        summary: standard.manifest.summary,
    }));
    const text = `${rows
        .map((row) => `${pad(row.id, 22)} ${pad(row.level, 8)} ${pad(row.version, 6)} ${pad(row.maturity, 12)} ${String(row.requirements)} req  ${row.summary}`)
        .join('\n')}\n`;
    textOrJson(io, args, text, 'standards list', { standards: rows });
    return ok;
}
function inspectData(standard) {
    const artifacts = Object.fromEntries(Object.entries(standard.manifest.artifacts).map(([key, value]) => [
        key,
        typeof value === 'string' ? `${standard.packagePath}/${value}` : value,
    ]));
    return {
        id: standard.manifest.id,
        name: standard.manifest.name,
        version: standard.manifest.version,
        maturity: standard.manifest.maturity,
        level: standard.manifest.level,
        extends: standard.manifest.extends,
        summary: standard.manifest.summary,
        applicability: standard.manifest.applicability,
        requirements: standard.manifest.requirements,
        artifacts,
        text: standardText(standard, 'standard'),
    };
}
function runStandardText(io, args, standards, subcommand) {
    const id = args[1];
    if (id === undefined || id.startsWith('--')) {
        io.stderr(`bulkness: ${subcommand} needs a standard id; see bulkness standards list\n`);
        return usageError;
    }
    const standard = findStandard(id, standards);
    if (standard === undefined) {
        io.stderr(`bulkness: no standard with id "${id}"; see bulkness standards list\n`);
        return usageError;
    }
    if (subcommand === 'inspect') {
        const data = inspectData(standard);
        textOrJson(io, args, String(data['text']), 'standards inspect', data);
        return ok;
    }
    const key = subcommand === 'audit-guide' ? 'audit' : 'remediation';
    const text = standardText(standard, key);
    const artifact = key === 'audit'
        ? standard.manifest.artifacts.audit
        : (standard.manifest.artifacts.remediation ?? '');
    textOrJson(io, args, text, `standards ${subcommand}`, {
        id: standard.manifest.id,
        guide: `${standard.packagePath}/${artifact}`,
        text,
    });
    return ok;
}
function selectForCheck(target, onlyStandard, standards) {
    if (onlyStandard === undefined) {
        const selected = selectStandards(target, standards);
        if (selected.length === 0) {
            return { ok: false, message: `no standard applies to ${target.path} (${target.kind})` };
        }
        return { ok: true, standards: selected };
    }
    const standard = findStandard(onlyStandard, standards);
    if (standard === undefined) {
        return {
            ok: false,
            message: `no standard with id "${onlyStandard}"; see bulkness standards list`,
        };
    }
    const check = standardApplies(standard, target);
    if (!check.applies) {
        return {
            ok: false,
            message: `standard "${onlyStandard}" does not apply to ${target.path}: ${check.basis}`,
        };
    }
    return { ok: true, standards: [standard] };
}
function runCheck(io, args, standards, version) {
    const target = resolveTarget(optionValue(args, '--target') ?? process.cwd());
    const selection = selectForCheck(target, optionValue(args, '--standard'), standards);
    if (!selection.ok) {
        io.stderr(`bulkness: ${selection.message}\n`);
        return usageError;
    }
    const generatedAt = hasFlag(args, '--stamp') ? new Date().toISOString() : null;
    const results = selection.standards.map((standard) => {
        const checkModule = CHECK_MODULES[standard.manifest.id];
        const findings = checkModule !== undefined ? checkModule(target, standard.manifest) : {};
        return buildCheckResult(standard, target, findings, version, generatedAt);
    });
    if (wantsJson(args)) {
        emit(okEnvelope('standards check', { target: { path: target.path, kind: target.kind }, results }));
    }
    else {
        io.stdout(results.map((result) => renderCheck(result, version)).join('\n'));
    }
    const failed = results.some((result) => result.summary.nonCompliant > 0);
    return { exitCode: failed ? ExitCode.RequirementsFailed : ExitCode.Ok };
}
function runValidate(io, args) {
    const target = resolveTarget(optionValue(args, '--target') ?? process.cwd());
    const directory = target.kind === 'unknown' ? target.baseDirectory : target.path;
    const diagnostics = collectManifestCandidates(directory).map((file) => {
        try {
            validateManifest(readJsonFile(file), file);
            return { file, ok: true, message: 'manifest satisfies the standard schema' };
        }
        catch (error) {
            return { file, ok: false, message: error instanceof Error ? error.message : String(error) };
        }
    });
    const allOk = diagnostics.every((item) => item.ok);
    if (wantsJson(args)) {
        emit(okEnvelope('standards validate', { files: diagnostics.length, diagnostics }));
    }
    else {
        const text = `${diagnostics
            .map((item) => `${item.ok ? 'ok  ' : 'fail'} ${item.file}\n     ${item.message}`)
            .join('\n')}\n${String(diagnostics.length)} manifest(s) checked\n`;
        io.stdout(text);
    }
    return { exitCode: allOk ? ExitCode.Ok : ExitCode.RequirementsFailed };
}
function runStandards(io, args, standards, version) {
    const subcommand = args[0];
    if (subcommand === 'list') {
        return runList(io, args, standards);
    }
    if (subcommand === 'inspect' ||
        subcommand === 'audit-guide' ||
        subcommand === 'remediation-guide') {
        return runStandardText(io, args, standards, subcommand);
    }
    if (subcommand === 'check') {
        return runCheck(io, args, standards, version);
    }
    if (subcommand === 'validate') {
        return runValidate(io, args);
    }
    io.stderr(`bulkness: unknown standards subcommand "${subcommand ?? ''}"; see bulkness help\n`);
    return usageError;
}
function isDirectory(candidate) {
    try {
        return statSync(candidate).isDirectory();
    }
    catch {
        return false;
    }
}
function collectManifestCandidates(directory) {
    const found = [];
    const walk = (current, depth) => {
        if (depth > 4) {
            return;
        }
        let entries;
        try {
            entries = readdirSync(current, { withFileTypes: true });
        }
        catch {
            return;
        }
        for (const entry of entries) {
            const child = path.join(current, entry.name);
            if (entry.name === 'manifest.json') {
                found.push(child);
                continue;
            }
            if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') {
                continue;
            }
            if (isDirectory(child)) {
                walk(child, depth + 1);
            }
        }
    };
    walk(directory, 0);
    return found.sort((a, b) => a.localeCompare(b));
}
function envelopeFailure(args, error) {
    if (error instanceof StandardLoadError && error.message.includes('does not exist')) {
        return {
            envelope: failEnvelope(args.join(' '), 'target_missing', error.message),
            exitCode: ExitCode.Usage,
        };
    }
    if (error instanceof StandardLoadError || error instanceof ArtifactError) {
        return {
            envelope: failEnvelope(args.join(' '), 'load_failed', error.message),
            exitCode: ExitCode.Internal,
        };
    }
    if (error instanceof ResultValidationError) {
        return {
            envelope: failEnvelope(args.join(' '), 'result_invalid', error.message),
            exitCode: ExitCode.Internal,
        };
    }
    return null;
}
export function run(argv, io) {
    const version = productVersion();
    const args = argv.slice();
    const first = args[0];
    if (first === '--version' || first === '-v' || first === 'version') {
        textOrJson(io, args, `${version}\n`, 'version', { name: 'bulkness', version });
        return ok;
    }
    if (first === undefined || first === 'help' || first === '--help' || first === '-h') {
        io.stdout(`${USAGE}\n`);
        return ok;
    }
    try {
        if (first === 'agent-guide') {
            const text = agentGuide();
            textOrJson(io, args, text, 'agent-guide', {
                product: { name: 'bulkness', version },
                guide: 'standards/agent-guide.md',
                text,
            });
            return ok;
        }
        const standards = loadStandards();
        if (first === 'standards') {
            return runStandards(io, args.slice(1), standards, version);
        }
        io.stderr(`bulkness: unknown command "${first}"; see bulkness help\n`);
        return usageError;
    }
    catch (error) {
        const failure = envelopeFailure(args, error);
        if (failure !== null) {
            emit(failure.envelope);
            return { exitCode: failure.exitCode };
        }
        throw error;
    }
}
function main() {
    const io = {
        stdout: (text) => process.stdout.write(text),
        stderr: (text) => process.stderr.write(text),
    };
    try {
        process.exitCode = run(process.argv.slice(2), io).exitCode;
    }
    catch (error) {
        io.stderr(`bulkness: internal error: ${error instanceof Error ? error.message : String(error)}\n`);
        process.exitCode = ExitCode.Internal;
    }
}
main();
