const BASE_URL = 'https://pokeapi.co/api/v2';
const LIMIT = 999;
const BATCH_SIZE = 50;

export async function fetchAllPokemon() {
  const listRes = await fetch(`${BASE_URL}/pokemon?limit=${LIMIT}`);
  if (!listRes.ok) throw new Error(`API: ${listRes.status}`);
  const listData = await listRes.json();
  const results = listData.results || [];

  const all = [];
  for (let i = 0; i < results.length; i += BATCH_SIZE) {
    const batch = results.slice(i, i + BATCH_SIZE);
    const details = await Promise.all(batch.map((r) => fetchDetails(r.url)));
    all.push(...details);
  }
  return all;
}

async function fetchDetails(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API: ${res.status}`);
  const data = await res.json();
  const image =
    data.sprites?.other?.['official-artwork']?.front_default ||
    data.sprites?.front_default ||
    '';
  const types = (data.types || []).map((t) => t.type.name);
  const height = (data.height != null ? data.height / 10 : 0);
  const weight = (data.weight != null ? data.weight / 10 : 0);
  return {
    id: data.id,
    name: data.name,
    image,
    types,
    height,
    weight,
  };
}

export function getUniqueTypes(pokemonList) {
  const set = new Set();
  pokemonList.forEach((p) => p.types.forEach((t) => set.add(t)));
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}
