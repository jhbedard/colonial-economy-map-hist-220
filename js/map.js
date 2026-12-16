// =============================================================
// map.js: builds the map, loads each layer, and fills the sidebar
// =============================================================

// ----- 1. Create the map -----
// MAP_BOUNDS is the whole area the map is allowed to show: roughly Texas to
// Newfoundland, Florida to Hudson Bay. Users can't pan or zoom out past it,
// so Europe, Asia, and South America never come into view.
// (Leaflet bounds are [[south, west], [north, east]] in degrees.)
const MAP_BOUNDS = L.latLngBounds([[24, -95], [52, -52]]);

// START_VIEW is what the map shows when the page first loads:
// roughly the Carolinas up to Maine and the Great Lakes.
const START_VIEW = [[32.5, -84], [46.5, -66]];

const map = L.map('map', {
  maxBounds: MAP_BOUNDS,
  maxBoundsViscosity: 1.0   // 1.0 = a solid wall: you can't drag past the edge at all
}).fitBounds(START_VIEW);

// Don't allow zooming out so far that anything outside MAP_BOUNDS shows.
// getBoundsZoom(..., true) gives the lowest zoom where the screen still fits
// INSIDE the bounds. It depends on window size, so recompute on resize.
function lockMinZoom() {
  map.setMinZoom(map.getBoundsZoom(MAP_BOUNDS, true));
}
lockMinZoom();
map.on('resize', lockMinZoom);

// Base map tiles: Esri "World Terrain Base", a free map that needs no API key.
// It shows coastlines, rivers, bays, and mountains (like the Appalachians),
// with NO modern borders, cities, or labels, so nothing from today
// distracts from the 1600s content.
// (We used CARTO tiles before, but CARTO now requires an API key.)
// Note: Esri's tile URLs use {z}/{y}/{x} (y before x).
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Terrain_Base/MapServer/tile/{z}/{y}/{x}', {
  attribution: 'Tiles &copy; Esri &mdash; Source: USGS, Esri, TANA, DeLorme, and NPS',
  maxZoom: 10,
  bounds: MAP_BOUNDS   // only download tiles inside the allowed area
}).addTo(map);

// Show the name labels only when zoomed in (at zoom 5 they overlap too much).
const LABEL_ZOOM = 6;
function updateLabelVisibility() {
  map.getContainer().classList.toggle('show-labels', map.getZoom() >= LABEL_ZOOM);
}
map.on('zoomend', updateLabelVisibility);
updateLabelVisibility();

// A separate drawing layer ("pane") for point markers, stacked ABOVE the
// big homeland circles. Without this, turning Layer 1 off and on again would
// redraw its circles on top of the markers and block clicks on them.
// (Leaflet's default shapes pane sits at z-index 400; this one is 450.)
map.createPane('points');
map.getPane('points').style.zIndex = 450;

// Trail lines get their own pane too: above the homeland circles (400)
// but below the dots (450), so dots sitting on a trail stay clickable.
map.createPane('lines');
map.getPane('lines').style.zIndex = 425;

// The big colonial-region circles (Layer 5) go BELOW everything else (350),
// so they never cover the nation circles, dots, or trails.
// Each region also gets a clickable name label (a Leaflet marker, which
// always sits on top), so its popup is easy to open.
map.createPane('regions');
map.getPane('regions').style.zIndex = 350;


// ----- 2. Colors -----
// Okabe–Ito palette: designed to be readable for people with color blindness.
const COLORS = {
  blue:   '#0072B2',
  orange: '#E69F00',
  green:  '#009E73',
  vermillion: '#D55E00',
  purple: '#CC79A7',
  black:  '#000000',
  yellow: '#F0E442',
  skyblue: '#56B4E9'
};


// One shared legend entry for everything orange: New France comparison cases.
// Several layers use it, but updateLegendAndInfo() shows it only once,
// at the bottom of the legend.
const NEW_FRANCE_LEGEND = {
  color: COLORS.orange,
  label: 'New France: shown for comparison (outside the English colonies)',
  dashed: true
};


// ----- 3. Small helpers -----

// Return the value, or "No data" if it's missing/empty.
function orNoData(value) {
  return (value === undefined || value === null || value === '') ? 'No data' : value;
}

// Show a card in the right-hand details panel (instead of a popup on the map).
// Called when someone clicks a feature on the map.
const detailsPanel = document.getElementById('details');
function showDetails(html) {
  detailsPanel.innerHTML = html;
  detailsPanel.scrollTop = 0;          // start each new card at its top
  // On phones the panel is below the map, so scroll it into view.
  if (window.innerWidth <= 760) detailsPanel.scrollIntoView({ behavior: 'smooth' });
}

// Make a map feature show its card in the panel when clicked.
function showOnClick(feature, html) {
  feature.on('click', function () { showDetails(html); });
}

// Build the HTML shown in a popup for one Native nation.
function nationPopup(p) {
  const sources = (p.sources && p.sources.length) ? p.sources.join('; ') : 'No data';
  return `
    <div class="popup">
      <h3>${orNoData(p.name)}</h3>
      ${p.also_known ? `<p class="aka">${p.also_known}</p>` : ''}
      <p class="label">Homeland (approximate)</p>
      <p>${orNoData(p.homeland)}</p>
      <p class="label">Economy in the 1600s</p>
      <p>${orNoData(p.economy)}</p>
      <p class="label">Legacy today</p>
      <p>${orNoData(p.legacy)}</p>
      ${p.outside_english ? '<p class="flag">Outside the English colonies (New France). Shown for comparison.</p>' : ''}
      <p class="sources"><strong>Sources:</strong> ${sources}</p>
    </div>`;
}

// Build the popup HTML for one fur-trade or wampum site (Layer 3).
function tradePopup(p) {
  const sources = (p.sources && p.sources.length) ? p.sources.join('; ') : 'No data';
  const kind = p.category === 'wampum' ? 'Wampum' : (p.category === 'fur' ? 'Fur trade' : 'No data');
  return `
    <div class="popup">
      <h3>${orNoData(p.name)}</h3>
      <p class="aka">${kind} · ${orNoData(p.date)} · ${orNoData(p.location_note)}</p>
      <p class="label">What happened in the 1600s</p>
      <p>${orNoData(p.then)}</p>
      <p class="label">Legacy</p>
      <p>${orNoData(p.legacy)}</p>
      ${p.outside_english ? '<p class="flag">Outside the English colonies (New France). Shown for comparison.</p>' : ''}
      <p class="sources"><strong>Sources:</strong> ${sources}</p>
    </div>`;
}

// Build the popup HTML for one colonial region (Layer 5).
function regionPopup(p) {
  const sources = (p.sources && p.sources.length) ? p.sources.join('; ') : 'No data';
  return `
    <div class="popup">
      <h3>${orNoData(p.name)}</h3>
      <p class="aka">${orNoData(p.years)}</p>
      <p class="label">Main products</p>
      <p>${orNoData(p.products)}</p>
      <p class="label">How colonists dealt with Native peoples</p>
      <p>${orNoData(p.native_role)}</p>
      <p class="label">How the Navigation Act of 1660 shaped the economy</p>
      <p>${orNoData(p.enumerated)}</p>
      ${p.then ? `<p class="label">What happened in the 1600s</p><p>${p.then}</p>` : ''}
      <p class="label">Legacy</p>
      <p>${orNoData(p.legacy)}</p>
      ${p.outside_english ? '<p class="flag">Outside the English colonies (New France). Shown for comparison.</p>' : ''}
      <p class="sources"><strong>Sources:</strong> ${sources}</p>
    </div>`;
}

// Build the popup HTML for one Native trail (Layer 4).
function trailPopup(p) {
  const sources = (p.sources && p.sources.length) ? p.sources.join('; ') : 'No data';
  return `
    <div class="popup">
      <h3>${orNoData(p.name)}</h3>
      <p class="aka">${orNoData(p.date)}</p>
      <p class="label">Route (approximate)</p>
      <p>${orNoData(p.route)}</p>
      <p class="label">What happened in the 1600s</p>
      <p>${orNoData(p.then)}</p>
      <p class="label">Legacy today</p>
      <p>${orNoData(p.legacy)}</p>
      <p class="sources"><strong>Sources:</strong> ${sources}</p>
    </div>`;
}

// Build the popup HTML for one crop/farming site (Layer 2).
function cropPopup(p) {
  const sources = (p.sources && p.sources.length) ? p.sources.join('; ') : 'No data';
  return `
    <div class="popup">
      <h3>${orNoData(p.name)}</h3>
      <p class="aka">${orNoData(p.date)} · ${orNoData(p.location_note)}</p>
      <p class="label">Crops</p>
      <p>${orNoData(p.crops)}</p>
      <p class="label">What happened in the 1600s</p>
      <p>${orNoData(p.then)}</p>
      <p class="label">Legacy today</p>
      <p>${orNoData(p.legacy)}</p>
      ${p.outside_english ? '<p class="flag">Outside the English colonies (New France). Shown for comparison.</p>' : ''}
      <p class="sources"><strong>Sources:</strong> ${sources}</p>
    </div>`;
}


// ----- 4. Layer definitions -----
// Each layer has: an id, a title for the checkbox, the data file to load,
// a function that turns the data into Leaflet shapes, legend entries,
// and a short explanation for the sidebar.
// To add a new layer later, add another object to this list.
const LAYERS = [
  {
    id: 'nations',
    title: 'Native nations (c. 1600–1650)',
    file: 'data/native-nations.geojson',
    on: true, // turned on when the page loads

    // Turn the GeoJSON points into soft circles with labels and popups.
    build: function (geojson) {
      const group = L.layerGroup();
      geojson.features.forEach(function (f) {
        const p = f.properties;
        const [lng, lat] = f.geometry.coordinates; // GeoJSON order is [longitude, latitude]
        const color = p.outside_english ? COLORS.orange : COLORS.blue;

        const circle = L.circle([lat, lng], {
          radius: (p.radius_km || 40) * 1000, // Leaflet wants meters
          color: color,
          weight: 1.5,
          fillColor: color,
          fillOpacity: 0.22,
          dashArray: p.outside_english ? '6 4' : null // dashed edge = comparison case
        });

        // Name label in the middle of the circle (shown only when zoomed in).
        circle.bindTooltip(p.name, { permanent: true, direction: 'center', className: 'nation-label' });
        showOnClick(circle, nationPopup(p));
        group.addLayer(circle);
      });
      return group;
    },

    legend: [
      { color: COLORS.blue,   label: 'Native nation in or near the English colonies' },
      NEW_FRANCE_LEGEND
    ],

    info: 'Major Native nations the English colonists traded, allied, and fought with. ' +
          'Circles show approximate core homelands, not fixed borders: territories shifted ' +
          'through trade, war, epidemics, and colonization. Circle size is a rough guide to area, not population. ' +
          'Colonists depended on these nations for food, trade goods, and knowledge of the land.'
  },

  {
    id: 'crops',
    title: 'Native crops and farming knowledge',
    file: 'data/native-crops.geojson',
    on: true,

    // Each site is a small dot with a fixed on-screen size (circleMarker),
    // unlike the homeland circles, which are sized in kilometers.
    build: function (geojson) {
      const group = L.layerGroup();
      geojson.features.forEach(function (f) {
        const p = f.properties;
        const [lng, lat] = f.geometry.coordinates;
        const color = p.outside_english ? COLORS.orange : COLORS.green;

        const dot = L.circleMarker([lat, lng], {
          pane: 'points',          // draw above the homeland circles
          radius: 8,               // pixels
          color: '#1d2b3a',        // dark outline so it shows on any background
          weight: 1.5,
          fillColor: color,
          fillOpacity: 0.95,
          dashArray: p.outside_english ? '4 3' : null
        });

        // Hover label: the site's name appears when the mouse is over the dot.
        dot.bindTooltip(p.name, { direction: 'top', offset: [0, -8] });
        showOnClick(dot, cropPopup(p));
        group.addLayer(dot);
      });
      return group;
    },

    legend: [
      { color: COLORS.green,  label: 'Native crop or farming knowledge used by English colonists' },
      NEW_FRANCE_LEGEND
    ],

    info: 'Corn, beans, squash, and tobacco were Native American crops, and Native farmers ' +
          'taught colonists how to grow them. Early colonies survived on Native corn and Native fields, ' +
          'and tobacco, a crop Native peoples developed, became the Chesapeake\'s main export. ' +
          'Hover over a dot to see its name, or click it for the full story.'
  },

  {
    id: 'trade',
    title: 'Fur trade and wampum',
    file: 'data/fur-wampum.geojson',
    on: true,

    // Same kind of fixed-size dots as Layer 2, colored by category.
    build: function (geojson) {
      const group = L.layerGroup();
      geojson.features.forEach(function (f) {
        const p = f.properties;
        const [lng, lat] = f.geometry.coordinates;

        // Pick a color: comparison case first, then by category.
        let color;
        if (p.outside_english) color = COLORS.orange;
        else if (p.category === 'wampum') color = COLORS.purple;
        else color = COLORS.vermillion; // fur trade

        const dot = L.circleMarker([lat, lng], {
          pane: 'points',
          radius: 8,
          color: '#1d2b3a',
          weight: 1.5,
          fillColor: color,
          fillOpacity: 0.95,
          dashArray: p.outside_english ? '4 3' : null
        });

        dot.bindTooltip(p.name, { direction: 'top', offset: [0, -8] });
        showOnClick(dot, tradePopup(p));
        group.addLayer(dot);
      });
      return group;
    },

    legend: [
      { color: COLORS.vermillion, label: 'Fur trade site' },
      { color: COLORS.purple,     label: 'Wampum: where it was made or used as money' },
      NEW_FRANCE_LEGEND
    ],

    info: 'Native hunters and traders supplied every beaver pelt the colonies sold to Europe, and they ' +
          'chose which colonists to trade with. Wampum, shell beads made by coastal Native peoples, worked ' +
          'as money across the region: the Dutch and English bought it on the coast and traded it inland for furs, ' +
          'and Massachusetts made it legal money in 1637.'
  },

  {
    id: 'trails',
    title: 'Native trails that became roads',
    file: 'data/native-trails.geojson',
    on: true,

    // Each trail is a dashed line. Dashed = approximate route.
    build: function (geojson) {
      const group = L.layerGroup();
      geojson.features.forEach(function (f) {
        const p = f.properties;
        // GeoJSON lines are lists of [lng, lat]; Leaflet wants [lat, lng].
        const latlngs = f.geometry.coordinates.map(([lng, lat]) => [lat, lng]);

        const line = L.polyline(latlngs, {
          pane: 'lines',
          color: COLORS.black,
          weight: 4,
          opacity: 0.85,
          dashArray: '10 7'
        });

        // "sticky" makes the hover label follow the mouse along the line.
        line.bindTooltip(p.name, { sticky: true });
        showOnClick(line, trailPopup(p));
        group.addLayer(line);
      });
      return group;
    },

    legend: [
      { color: COLORS.black, label: 'Native trail later used by colonists (approximate route)', line: true }
    ],

    info: 'Colonists did not cut their first routes through an empty wilderness. They traveled, traded, and ' +
          'settled along paths Native peoples had already made, and some of those routes still guide ' +
          'highways today. Only trails with a dependable source for both the Native path and the modern road are shown.'
  },

  {
    id: 'regions',
    title: 'Colonial regional economies and the Navigation Act',
    file: 'data/regional-economies.geojson',
    on: true,

    // Each region = a large, faint circle (approximate area) plus a
    // clickable name label at its center. Both open the same popup.
    build: function (geojson) {
      const group = L.layerGroup();
      geojson.features.forEach(function (f) {
        const p = f.properties;
        const [lng, lat] = f.geometry.coordinates;
        const color = p.outside_english ? COLORS.orange : COLORS.skyblue;
        const popupHtml = regionPopup(p);

        const area = L.circle([lat, lng], {
          pane: 'regions',
          radius: (p.radius_km || 120) * 1000,
          color: color,
          weight: 3,
          fillColor: color,
          fillOpacity: 0.08,
          dashArray: '2 8'           // dotted edge = approximate region
        });
        showOnClick(area, popupHtml);
        group.addLayer(area);

        // The name label: an HTML "pill" drawn with CSS (see .region-label in style.css).
        // Labels sit at the circle's center unless the data gives label_at
        // (used to keep the New York and New England labels from overlapping).
        const labelLatLng = p.label_at ? [p.label_at[1], p.label_at[0]] : [lat, lng];
        const label = L.marker(labelLatLng, {
          icon: L.divIcon({
            className: 'region-label' + (p.outside_english ? ' comparison' : ''),
            // Styles go on the inner <span>: Leaflet uses the outer element's
            // CSS transform to position the marker, so we must not touch it.
            // Short label on the map (p.label); the full name is in the popup.
            html: `<span>${p.label || p.name}</span>`,
            iconSize: null           // let CSS size the label to fit the text
          }),
          title: p.name + ': click for details'
        });
        showOnClick(label, popupHtml);
        group.addLayer(label);
      });
      return group;
    },

    legend: [
      { color: COLORS.skyblue, label: 'English colonial region (approximate). Click its name.', dashed: true },
      NEW_FRANCE_LEGEND
    ],

    info: 'The Navigation Act of 1660 listed "enumerated" goods (sugar, tobacco, cotton wool, indigo, ginger, ' +
          'and dyeing woods) that English colonies could ship only to England or other English territories. ' +
          'The Chesapeake\'s tobacco was on the list. The goods that came through Native trade, such as furs, ' +
          'deerskins, and wampum, were not, and neither were New England\'s fish and timber. The Act also required ' +
          'colonial trade to travel in English or colonial ships with mostly English crews. Each region\'s card ' +
          'shows how its colonists dealt with Native peoples and how the Act shaped its economy.'
  }
  // All five planned layers are now in this list.
];


// ----- 5. Load layers and build the sidebar -----
const loadedLayers = {}; // id -> Leaflet layer, filled in as data loads

// Fetch a layer's data file and build its map shapes (only once).
async function loadLayer(layer) {
  if (loadedLayers[layer.id]) return loadedLayers[layer.id];
  const response = await fetch(layer.file);
  if (!response.ok) throw new Error(`Could not load ${layer.file} (${response.status})`);
  const data = await response.json();
  loadedLayers[layer.id] = layer.build(data);
  return loadedLayers[layer.id];
}

// Turn a layer on or off when its checkbox changes.
async function setLayerVisible(layer, visible) {
  try {
    const leafletLayer = await loadLayer(layer);
    if (visible) leafletLayer.addTo(map);
    else map.removeLayer(leafletLayer);
  } catch (err) {
    console.error(err);
    alert('Sorry, a map layer failed to load: ' + err.message);
  }
  updateLegendAndInfo();
}

// Rebuild the legend and explanation boxes for the layers that are checked.
function updateLegendAndInfo() {
  const legendDiv = document.getElementById('legend');
  const infoDiv = document.getElementById('layer-info');
  const active = LAYERS.filter(l => document.getElementById('toggle-' + l.id).checked);

  if (active.length === 0) {
    legendDiv.innerHTML = '<p class="legend-empty">Turn on a layer to see its legend.</p>';
    infoDiv.innerHTML = '';
    return;
  }

  // Gather the legend items of every active layer into one list.
  // The shared New France item is pulled out and added once, at the end.
  const items = [];
  let showNewFrance = false;
  active.forEach(l => l.legend.forEach(item => {
    if (item === NEW_FRANCE_LEGEND) showNewFrance = true;
    else items.push(item);
  }));
  if (showNewFrance) items.push(NEW_FRANCE_LEGEND);

  // Each legend item is either a round swatch (areas and dots)
  // or, if item.line is true, a short dashed bar (trails).
  legendDiv.innerHTML = items.map(item => {
    const swatch = item.line
      ? `<span class="legend-line" style="border-top:4px dashed ${item.color};"></span>`
      : `<span class="legend-swatch" style="background:${item.color}38; border:2px ${item.dashed ? 'dashed' : 'solid'} ${item.color};"></span>`;
    return `<div class="legend-item">${swatch}${item.label}</div>`;
  }).join('');

  infoDiv.innerHTML = active.map(l => `
    <div class="layer-info-block"><strong>${l.title}</strong><p>${l.info}</p></div>`).join('');
}

// Create one checkbox per layer in the sidebar.
const controls = document.getElementById('layer-controls');
LAYERS.forEach(function (layer) {
  const label = document.createElement('label');
  label.className = 'layer-toggle';
  label.innerHTML = `<input type="checkbox" id="toggle-${layer.id}" ${layer.on ? 'checked' : ''}> ${layer.title}`;
  controls.appendChild(label);

  const checkbox = label.querySelector('input');
  checkbox.addEventListener('change', () => setLayerVisible(layer, checkbox.checked));
  if (layer.on) setLayerVisible(layer, true);
});

updateLegendAndInfo();


// ----- 6. Sidebar tabs (Home / Sources) -----
// Clicking a tab button marks it active and shows only its panel.
// Each button's data-tab="home" matches the panel with id="tab-home", and so on.
const tabButtons = document.querySelectorAll('.tab');
tabButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    tabButtons.forEach(function (b) {
      const isThis = (b === button);
      b.classList.toggle('active', isThis);
      b.setAttribute('aria-selected', isThis ? 'true' : 'false');
      document.getElementById('tab-' + b.dataset.tab).hidden = !isThis;
    });
  });
});
