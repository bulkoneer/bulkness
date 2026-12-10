/**
 * Stable command envelope: one JSON object on stdout, outcome by exit code.
 *
 * The shape and the exit-code discipline follow the publisher's earlier MIT-licensed
 * command-line tool, re-implemented here so that this package carries no dependency on
 * unpublished internal tooling.
 */
export const ExitCode = {
    Ok: 0,
    RequirementsFailed: 1,
    Usage: 2,
    Internal: 4,
};
export function okEnvelope(command, data) {
    return { ok: true, command, data };
}
export function failEnvelope(command, code, message) {
    return { ok: false, command, error: { code, message } };
}
export function emit(envelope) {
    process.stdout.write(`${JSON.stringify(envelope, null, 2)}\n`);
}
