import { readFileSync } from 'node:fs';
import path from 'node:path';
import { packageRoot, standardsRoot } from "./standards.js";
export const AGENT_GUIDE_ASSET = 'agent-guide.md';
export class ArtifactError extends Error {
}
function readText(file, label) {
    try {
        return readFileSync(file, 'utf8');
    }
    catch {
        throw new ArtifactError(`${label} is not available at ${file}`);
    }
}
/** The operating instructions an agent follows when a project declares Bulkness. */
export function agentGuide() {
    return readText(path.join(standardsRoot(), AGENT_GUIDE_ASSET), 'the agent guide');
}
export function standardArtifactPath(standard, artifact) {
    return path.join(packageRoot(), standard.packagePath, artifact);
}
export function standardText(standard, key) {
    const manifest = standard.manifest;
    let artifact;
    if (key === 'standard') {
        artifact = manifest.artifacts.standard;
    }
    else if (key === 'audit') {
        artifact = manifest.artifacts.audit;
    }
    else {
        artifact = manifest.artifacts.remediation ?? null;
    }
    if (artifact === null) {
        throw new ArtifactError(`standard ${manifest.id} declares no remediation guide`);
    }
    return readText(standardArtifactPath(standard, artifact), `the ${key} guide of ${manifest.id}`);
}
