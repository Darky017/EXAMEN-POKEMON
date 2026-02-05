import { fetchAllPokemon, getUniqueTypes } from './services/pokeapi.js';
import { filterPokemon } from './utils/filters.js';

let allPokemon = [];
let filteredList = [];
let currentPage = 0;
const PAGE_SIZE = 24;

const loadingEl = document.getElementById('loading-msg');
const cardsGrid = document.getElementById('cards-grid');
const emptyMsg = document.getElementById('empty-msg');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const notCheckbox = document.getElementById('not-operator');
let selectedTypes = [];
const typeStrip = document.getElementById('type-strip');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');

const TYPE_ICONS_FA = {
  bug: 'fa-solid fa-bug',
  dark: 'fa-solid fa-moon',
  dragon: 'fa-solid fa-dragon',
  electric: 'fa-solid fa-bolt',
  fairy: 'fa-solid fa-wand-magic-sparkles',
  fighting: 'fa-solid fa-hand-fist',
  fire: 'fa-solid fa-fire',
  flying: 'fa-solid fa-dove',
  ghost: 'fa-solid fa-ghost',
  grass: 'fa-solid fa-leaf',
  ground: 'fa-solid fa-mountain-sun',
  ice: 'fa-solid fa-snowflake',
  normal: 'fa-solid fa-circle',
  poison: 'fa-solid fa-skull',
  psychic: 'fa-solid fa-brain',
  rock: 'fa-solid fa-mountain',
  steel: 'fa-solid fa-shield-halved',
  water: 'fa-solid fa-droplet',
};

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function formatId(id) {
  return '#' + String(id).padStart(3, '0');
}

function formatHeight(m) {
  return (m != null ? Number(m) : 0).toFixed(1) + ' M';
}

function formatWeight(kg) {
  return (kg != null ? Number(kg) : 0).toFixed(1) + ' KG';
}

const ICON_RULER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 8h18M3 16h18M5 8v8M8 8v8M11 8v8M14 8v8M17 8v8M20 8v8"/></svg>';
const ICON_SCALE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v18M8 21h8M9 10l3-4 3 4M9 14l3 4 3-4"/><circle cx="12" cy="14" r="2"/></svg>';
const ICON_BOLT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M13 2L9 12h4l-4 10 8-10h-4l4-10z"/></svg>';

function getSelectedTypes() {
  return [...selectedTypes];
}

function renderPage() {
  const start = currentPage * PAGE_SIZE;
  const pageList = filteredList.slice(start, start + PAGE_SIZE);
  cardsGrid.innerHTML = '';
  if (filteredList.length === 0) {
    cardsGrid.hidden = true;
    emptyMsg.hidden = false;
    updatePaginationButtons();
    return;
  }
  emptyMsg.hidden = true;
  cardsGrid.hidden = false;
  pageList.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'pokemon-card';
    const typesHtml = (p.types || [])
      .map((t) => `<span class="type-tag type-${t}">${capitalize(t)}</span>`)
      .join('');
    const detailUrl = `https://pokeapi.co/api/v2/pokemon/${p.id}`;
    card.innerHTML = `
      <img class="card-image" src="${p.image || ''}" alt="${capitalize(p.name)}" loading="lazy">
      <h2 class="card-name">${capitalize(p.name)}</h2>
      <div class="card-types">${typesHtml}</div>
      <div class="card-stats">
        <span>${ICON_RULER} ${formatHeight(p.height)}</span>
        <span>${ICON_SCALE} ${formatWeight(p.weight)}</span>
      </div>
      <a href="${detailUrl}" target="_blank" rel="noopener" class="card-details-btn">${ICON_BOLT} Más detalles</a>
    `;
    cardsGrid.appendChild(card);
  });
  updatePaginationButtons();
}

function updatePaginationButtons() {
  if (!btnPrev || !btnNext) return;
  const totalPages = Math.ceil(filteredList.length / PAGE_SIZE);
  btnPrev.disabled = currentPage <= 0;
  btnNext.disabled = currentPage >= totalPages - 1 || totalPages <= 1;
}

function applyFilters() {
  const text = searchInput.value;
  const selected = getSelectedTypes();
  const notMode = notCheckbox.checked;
  filteredList = filterPokemon(allPokemon, text, selected, notMode);
  currentPage = 0;
  renderPage();
  updateStripActiveState();
}

function updateStripActiveState() {
  if (!typeStrip) return;
  const selected = getSelectedTypes();
  typeStrip.querySelectorAll('.type-strip-btn').forEach((btn) => {
    const type = btn.getAttribute('data-type');
    btn.classList.toggle('active', selected.includes(type));
  });
}

function fillTypeStrip() {
  if (!typeStrip) return;
  const types = getUniqueTypes(allPokemon);
  typeStrip.innerHTML = '';
  types.forEach((t) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `type-strip-btn type-${t}`;
    btn.dataset.type = t;
    btn.title = capitalize(t);
    const faClass = TYPE_ICONS_FA[t] || TYPE_ICONS_FA.normal;
    btn.innerHTML = `<i class="type-strip-icon ${faClass}" aria-hidden="true"></i><span class="type-strip-label">${capitalize(t)}</span>`;
    typeStrip.appendChild(btn);
  });
}

function toggleTypeInSelect(type) {
  const idx = selectedTypes.indexOf(type);
  if (idx >= 0) selectedTypes.splice(idx, 1);
  else selectedTypes.push(type);
  applyFilters();
}

async function init() {
  try {
    allPokemon = await fetchAllPokemon();
    loadingEl.hidden = true;
    fillTypeStrip();
    applyFilters();
  } catch (err) {
    console.error(err);
    window.location.replace(new URL('error.html', window.location.href).href);
  }
}

function redirectToErrorImage() {
  window.location.replace(new URL('error.html', window.location.href).href);
}

window.addEventListener('unhandledrejection', (event) => {
  console.error(event.reason);
  redirectToErrorImage();
});

searchInput.addEventListener('input', applyFilters);
searchInput.addEventListener('change', applyFilters);
if (searchBtn) searchBtn.addEventListener('click', applyFilters);
notCheckbox.addEventListener('change', applyFilters);

const btnTestError = document.getElementById('btn-test-error');
if (btnTestError) btnTestError.addEventListener('click', redirectToErrorImage);

if (typeStrip) {
  typeStrip.addEventListener('click', (e) => {
    const btn = e.target.closest('.type-strip-btn');
    if (btn && btn.dataset.type) toggleTypeInSelect(btn.dataset.type);
  });
}

if (btnPrev) btnPrev.addEventListener('click', () => { currentPage--; renderPage(); });
if (btnNext) btnNext.addEventListener('click', () => { currentPage++; renderPage(); });

init();
