// Students are minors: their names never go to an AI provider. Prompts carry a placeholder
// instead, and the name is put back into the reply on our side.
export const NAME_TOKEN = '[STUDENT]';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function hideName(text: string, name: string): string {
  const full = name.trim();
  if (!full) return text;
  const first = full.split(/\s+/)[0];
  const out = text.split(full).join(NAME_TOKEN);
  return first.length > 1 ? out.replace(new RegExp(`\\b${escapeRegex(first)}\\b`, 'g'), NAME_TOKEN) : out;
}

export function restoreName(text: string, name: string): string {
  const first = name.trim().split(/\s+/)[0];
  return first ? text.split(NAME_TOKEN).join(first) : text;
}
