import { readFileSync } from 'node:fs';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
/** ajv accepts any object as a schema; the shape is enforced by the schema itself. */
export function isSchema(value) {
    return isRecord(value);
}
export function readJsonFile(file) {
    return JSON.parse(readFileSync(file, 'utf8'));
}
