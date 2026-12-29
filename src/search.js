// Ignores case and accents: "pokemon" finds "Pokémon"
const normalize = (text) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function matches(search, ...fields) {
  const haystack = normalize(fields.filter(Boolean).join(" "));
  return normalize(search)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}
