# PokéDex - Kanto Tech

Prototipo de visualización con filtrado lógico (texto + tipo + operador NOT).

## Cómo ejecutar

Abre el proyecto con un **servidor local** (necesario por CORS al usar la API):

```bash
# Opción 1: npx (Node.js)
npx serve .

# Opción 2: Python
python -m http.server 8080
```

Luego abre en el navegador la URL que indique (por ejemplo `http://localhost:3000` o `http://localhost:8080`).

## Funcionalidad

- **Carga automática** de los primeros 999 Pokémon al iniciar (PokéAPI).
- **Super Buscador:** input por nombre o número, selector de tipos (selección múltiple con Ctrl/Cmd), switch **Operador NOT** para búsqueda exclusiva.
- **Tarjetas:** imagen official-artwork, nombre, ID (#001), etiquetas de tipos con colores.
- Código modular, filtros sin mutar el array original, CSS con Flexbox/Grid.
