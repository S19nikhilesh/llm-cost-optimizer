import { validateWorkloadLine } from './workloadSchema.js';

export function parseIntakeResponse(raw) {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Response must be a string', lines: [] };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return { ok: false, error: `Invalid JSON: ${err.message}`, lines: [] };
  }

  if (!parsed || !Array.isArray(parsed.lines)) {
    return { ok: false, error: 'Response must contain a "lines" array', lines: [] };
  }

  if (parsed.lines.length === 0) {
    return { ok: false, error: 'No workload lines extracted', lines: [] };
  }

  const validated = [];
  const errors = [];

  parsed.lines.forEach((line, index) => {
    const result = validateWorkloadLine(line);
    if (result.valid) {
      validated.push(line);
    } else {
      errors.push(`Line ${index + 1}: ${result.errors.join('; ')}`);
    }
  });

  if (errors.length > 0) {
    return { ok: false, error: errors.join(' | '), lines: validated };
  }

  return { ok: true, lines: validated, error: null };
}