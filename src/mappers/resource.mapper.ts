import { resources, type Resource } from '../lib/resources';
export function toDto(resource: Resource, row: Record<string, unknown>) {
  const allowed = [resources[resource].pk, ...Object.keys(resources[resource].schema.shape)];
  return Object.fromEntries(allowed.map(key => [key, row[key] instanceof Date ? (row[key] as Date).toISOString() : row[key]]));
}
