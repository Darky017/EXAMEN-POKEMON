export function filterPokemon(list, text, selectedTypes, notMode) {
  const textTrim = (text || '').trim().toLowerCase();
  const hasText = textTrim.length > 0;
  const hasTypes = selectedTypes && selectedTypes.length > 0;

  return list.filter((p) => {
    const matchText = !hasText || matchesText(p, textTrim);
    const matchTypes = !hasTypes || matchesTypes(p, selectedTypes);

    if (notMode) {
      return (!hasText || !matchText) && (!hasTypes || !matchTypes);
    }
    return matchText && matchTypes;
  });
}

function matchesText(pokemon, text) {
  const name = (pokemon.name || '').toLowerCase();
  const idStr = String(pokemon.id);
  return name.includes(text) || idStr.includes(text);
}

function matchesTypes(pokemon, selectedTypes) {
  const pTypes = pokemon.types || [];
  return selectedTypes.some((t) => pTypes.includes(t));
}
