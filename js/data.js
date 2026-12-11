export const STUDIO = {
  name: 'A+S Design Studio',
  mark: 'A+S',
  location: 'Hyderabad, India',
  disciplines: ['Architecture', 'Interior Design', 'Landscape', 'Spatial Planning'],
  instagram: 'https://www.instagram.com/aplussdesign.studio/',
  tagline: 'Architecture, interiors, and spaces shaped around proportion, daylight, and honest materials.',
};

export const HERO_PROMPTS = [
  { label: 'Open-plan living', query: 'open-plan living timber glazing' },
  { label: 'A warmer kitchen', query: 'warm kitchen stone walnut island' },
  { label: 'A calm bedroom', query: 'calm bedroom dusk linen headboard' },
  { label: 'Stone & timber', query: 'stone timber joinery courtyard' },
];

export const SERVICES = [
  {
    fig: 'FIG. 02',
    title: 'Architectural Design & Spatial Planning',
    summary:
      'From initial site orientation and structural grid to room proportions and daylight axes, we plan residences and commercial spaces as coherent spatial sequences.',
    scopeNote: 'Residential & commercial · Scope and timeline confirmed per brief',
    media: './assets/posters/flow/orbit.jpg',
    mediaAlt: 'Concept residence exterior showing stone base and glazed corner',
    provenance: 'CONCEPT STUDY · AI-GENERATED EXTERIOR',
    filterRoom: 'exterior',
  },
  {
    fig: 'FIG. 03',
    title: 'Residential Interiors',
    summary:
      'Calm, tactile rooms anchored by natural timber, stone, lime-toned plaster, and layered textiles—composed for quiet everyday living.',
    scopeNote: 'Apartments & private homes · Full interior specification',
    media: './assets/posters/living.jpg',
    mediaAlt: 'Reference living room with timber furniture and steel-framed glazing',
    provenance: 'STOCK REFERENCE STUDY · NOT CLIENT WORK',
    filterRoom: 'living',
  },
  {
    fig: 'FIG. 04',
    title: 'Kitchens, Joinery & Materiality',
    summary:
      'Integrated walnut cabinetry, monolithic stone islands, and bespoke millwork detailed down to edge profiles, hardware, and concealed task lighting.',
    scopeNote: 'Bespoke cabinetry, stone selection & hardware detailing',
    media: './assets/posters/kitchen.jpg',
    mediaAlt: 'Reference kitchen with pale stone worktop and natural daylight',
    provenance: 'STOCK REFERENCE STUDY · NOT CLIENT WORK',
    filterRoom: 'kitchen',
  },
  {
    fig: 'FIG. 05',
    title: 'Landscape, Courtyards & Thresholds',
    summary:
      'Reflecting pools, planted courts, and sheltered arrival paths that blur the boundary between indoor rooms and outdoor light.',
    scopeNote: 'Integrated landscape & exterior threshold design',
    media: './assets/posters/flow/pavilion.jpg',
    mediaAlt: 'Separate pavilion concept facing a calm reflecting pool at dusk',
    provenance: 'SEPARATE CONCEPT STUDY · AI-GENERATED',
    filterRoom: 'exterior',
  },
];

export const ROOM_STUDIES = [
  {
    id: 'living',
    zone: '01 / LIVING',
    title: 'The threshold',
    name: 'living room',
    feature: 'Glazing & timber spine',
    spot: [73, 50],
    copy: 'A timber seating group anchors the room while slender metal glazing keeps the garden sightline open.',
    detail:
      'Dark metal frames define the perimeter without closing it off. Warm oak underfoot and low joinery make the centre feel intimate against the glass edge.',
    colors: ['#a4724d', '#314141', '#b0a696', '#e2d6c2'],
    video: './assets/video/living.mp4',
    poster: './assets/posters/living.jpg',
    creditUrl: 'https://mixkit.co/free-stock-video/modern-living-room-with-wooden-furniture-3090/',
    creditLabel: 'Mixkit stock study (3090)',
    pieces: [
      [12, 16, 205, 5, 49, '#857d6a'],
      [12, 22, 5, 142, 46, '#648582'],
      [212, 22, 5, 142, 46, '#648582'],
      [58, 47, 116, 18, 19, '#ab7449'],
      [101, 82, 40, 57, 16, '#b38255'],
      [65, 90, 25, 42, 19, '#546158'],
      [149, 90, 25, 42, 19, '#546158'],
      [168, 125, 22, 18, 25, '#af8158'],
    ],
  },
  {
    id: 'kitchen',
    zone: '02 / KITCHEN',
    title: 'Light across stone',
    name: 'kitchen',
    feature: 'Daylight & stone island',
    spot: [63, 39],
    copy: 'A pale worktop catches raking daylight while darker openings give the room clear visual rhythm.',
    detail:
      'The island doubles as preparation counter and circulation threshold. Grazing daylight brings out subtle stone texture without busy ornament.',
    colors: ['#e6dac3', '#c0a882', '#70675a', '#363b35'],
    video: './assets/video/kitchen.mp4',
    poster: './assets/posters/kitchen.jpg',
    creditUrl: 'https://mixkit.co/free-stock-video/interior-view-of-a-spacious-modern-kitchen-43033/',
    creditLabel: 'Mixkit stock study (43033)',
    pieces: [
      [12, 16, 205, 5, 52, '#b4a591'],
      [12, 22, 5, 142, 45, '#a99a83'],
      [27, 29, 169, 28, 28, '#c8b593'],
      [51, 31, 47, 22, 30, '#505851'],
      [96, 80, 89, 42, 28, '#b6a287'],
      [91, 74, 99, 54, 30, '#dbd0b9'],
      [106, 132, 16, 14, 16, '#81725f'],
      [143, 132, 16, 14, 16, '#81725f'],
    ],
  },
  {
    id: 'bedroom',
    zone: '03 / BEDROOM',
    title: 'A softer edge',
    name: 'bedroom',
    feature: 'Two temperatures of light',
    spot: [69, 45],
    copy: 'Warm bedside lamps meet cool twilight through full-height glazing, giving a quiet room depth.',
    detail:
      'Daylight and task lighting enter from opposite planes. One continuous timber headboard anchors the room horizontally without clutter.',
    colors: ['#c2aa83', '#e0c9a6', '#536d7d', '#494941'],
    video: './assets/video/bedroom.mp4',
    poster: './assets/posters/bedroom.jpg',
    creditUrl: 'https://mixkit.co/free-stock-video/master-bedroom-and-window-3111/',
    creditLabel: 'Mixkit stock study (3111)',
    pieces: [
      [12, 16, 205, 5, 49, '#a5937c'],
      [12, 22, 5, 142, 43, '#a39481'],
      [212, 22, 5, 142, 40, '#718e92'],
      [75, 42, 81, 83, 16, '#a3916d'],
      [76, 44, 79, 80, 21, '#ddd1b4'],
      [74, 36, 84, 7, 35, '#a68458'],
      [81, 48, 32, 20, 25, '#d8c4a1'],
      [118, 48, 32, 20, 25, '#6c8996'],
      [47, 49, 21, 24, 19, '#ae8b5b'],
      [164, 49, 21, 24, 19, '#ae8b5b'],
      [170, 55, 11, 11, 29, '#dbc39a'],
    ],
  },
];

export const PROJECTS = [
  {
    slug: 'sandstone-court',
    fig: 'STUDY 01',
    title: 'Sandstone Court',
    status: 'CONCEPT STUDY · NOT BUILT WORK',
    location: 'Prototype Residence · Concept',
    type: 'Residential Interior Study',
    room: 'living',
    materials: ['linen', 'oak', 'ivory marble'],
    ratio: '16 / 10',
    heroImage: './assets/posters/living.jpg',
    heroVideo: './assets/video/living.mp4',
    descriptor: 'A pale, open-plan living scheme pairing oat linen seating, warm oak planks, and slender dark glazing.',
    brief: 'Explore how an open-plan living room can feel grounded and warm while preserving uninterrupted sightlines to a garden court.',
    constraints: 'Long glazed perimeter risks feeling cold or visually fragmented without a calm central anchor.',
    response: 'Positioned a low modular sofa facing a rounded ivory stone table on a woven wool rug, backed by built-in walnut joinery.',
    palette: [
      { name: 'Oat Linen', hex: '#ccbb9c' },
      { name: 'Warm Oak', hex: '#a4724d' },
      { name: 'Ivory Marble', hex: '#d0c8b1' },
      { name: 'Charcoal Steel', hex: '#282d29' },
    ],
    revealJump: '0.512',
    credit: 'Stock reference clip (Mixkit 3090) paired with original 3D spatial study',
  },
  {
    slug: 'olive-pavilion',
    fig: 'STUDY 02',
    title: 'Olive Pavilion',
    status: 'CONCEPT STUDY · NOT BUILT WORK',
    location: 'Prototype Residence · Concept',
    type: 'Kitchen & Dining Study',
    room: 'kitchen',
    materials: ['walnut', 'stone', 'brass'],
    ratio: '4 / 5',
    heroImage: './assets/posters/kitchen.jpg',
    heroVideo: './assets/video/kitchen.mp4',
    descriptor: 'Walnut cabinetry and a monolithic veined stone island anchored by warm brass task lighting.',
    brief: 'Unify food preparation and social gathering without visual clutter or overhead bulkhead bulk.',
    constraints: 'Deep floor plate requires clear daylight penetration and clean circulation around the central island.',
    response: 'Kept tall storage against the rear wall in vertical walnut joinery and centred a waterfall stone island under a linear brass pendant.',
    palette: [
      { name: 'Smoked Walnut', hex: '#6a442b' },
      { name: 'Verde Stone', hex: '#617b6d' },
      { name: 'Olive Weave', hex: '#74815f' },
      { name: 'Brushed Brass', hex: '#9e7746' },
    ],
    revealJump: '0.580',
    credit: 'Stock reference clip (Mixkit 43033) paired with original 3D spatial study',
  },
  {
    slug: 'night-garden',
    fig: 'STUDY 03',
    title: 'Night Garden',
    status: 'CONCEPT STUDY · NOT BUILT WORK',
    location: 'Prototype Residence · Concept',
    type: 'Private Suite & Bath Study',
    room: 'bedroom',
    materials: ['walnut', 'linen', 'basalt'],
    ratio: '3 / 2',
    heroImage: './assets/posters/bedroom.jpg',
    heroVideo: './assets/video/bedroom.mp4',
    descriptor: 'A quiet private suite defined by ribbed walnut panelling, soft linen drapery, and indirect evening light.',
    brief: 'Design a restorative bedroom and bathing suite that balances cool dusk views with warm, glare-free night lighting.',
    constraints: 'Full-height glass requires careful acoustic softening and concealed lighting angles.',
    response: 'Introduced a full-width slatted walnut headboard, layered natural textiles, and low bedside & mirror illumination.',
    palette: [
      { name: 'Cognac Accent', hex: '#a36849' },
      { name: 'Walnut Ribbing', hex: '#6c472e' },
      { name: 'Plaster White', hex: '#ded4c4' },
      { name: 'Noir Basalt', hex: '#484441' },
    ],
    revealJump: '0.694',
    credit: 'Stock reference clip (Mixkit 3111) paired with original 3D spatial study',
  },
  {
    slug: 'reflecting-court',
    fig: 'STUDY 04',
    title: 'Reflecting Court Residence',
    status: 'AI-GENERATED EXTERIOR CONCEPT · SEPARATE STUDY',
    location: 'Hyderabad Climate Study · Concept',
    type: 'Exterior & Landscape Concept',
    room: 'exterior',
    materials: ['basalt', 'timber', 'glass'],
    ratio: '16 / 9',
    heroImage: './assets/posters/flow/reveal.jpg',
    heroVideo: './assets/video/flow/reveal.mp4',
    descriptor: 'Deep timber roof overhangs and a shallow reflecting pool frame a two-storey glazed corner.',
    brief: 'Study evening illumination, deep solar shading overhangs, and water-court arrival choreography.',
    constraints: 'AI-generated visual study exploring exterior massing; kept distinct from interior stock clips and pavilion studies.',
    response: 'Cantilevered timber soffits shelter double-height glazing while step stones cross a dark basalt water court.',
    palette: [
      { name: 'Deep Basalt', hex: '#373b35' },
      { name: 'Teak Soffit', hex: '#9b6b43' },
      { name: 'Warm Glow', hex: '#e8c49b' },
      { name: 'Water Slate', hex: '#426859' },
    ],
    revealJump: '0.405',
    credit: 'User-supplied Google Flow AI exterior study (reveal / approach / orbit)',
  },
];

export const LIBRARY_ITEMS = [
  {
    id: 'lib-living-study',
    title: 'Open-plan living & glazed threshold',
    projectSlug: 'sandstone-court',
    room: 'living',
    type: 'interior',
    materials: ['oak', 'timber', 'linen', 'glass'],
    tags: ['open-plan', 'living', 'timber', 'oak', 'glazing', 'warm', 'daylight', 'sofa', 'seating'],
    provenance: 'STOCK REFERENCE · MIXKIT 3090',
    caption: 'Timber seating group anchored inside dark steel-framed perimeter glazing.',
    image: './assets/posters/living.jpg',
    video: './assets/video/living.mp4',
  },
  {
    id: 'lib-kitchen-study',
    title: 'Pale stone kitchen & island circulation',
    projectSlug: 'olive-pavilion',
    room: 'kitchen',
    type: 'interior',
    materials: ['stone', 'marble', 'walnut', 'timber'],
    tags: ['kitchen', 'warmer', 'warm', 'stone', 'island', 'daylight', 'joinery', 'worktop', 'minimal'],
    provenance: 'STOCK REFERENCE · MIXKIT 43033',
    caption: 'Raking natural daylight across a pale stone counter and clean circulation lines.',
    image: './assets/posters/kitchen.jpg',
    video: './assets/video/kitchen.mp4',
  },
  {
    id: 'lib-bedroom-study',
    title: 'Quiet bedroom in dusk & warm lamp light',
    projectSlug: 'night-garden',
    room: 'bedroom',
    type: 'interior',
    materials: ['walnut', 'timber', 'linen'],
    tags: ['calm', 'bedroom', 'suite', 'dusk', 'headboard', 'linen', 'quiet', 'warm', 'sleep'],
    provenance: 'STOCK REFERENCE · MIXKIT 3111',
    caption: 'Horizontal timber headboard balancing warm bedside light and cool evening glass.',
    image: './assets/posters/bedroom.jpg',
    video: './assets/video/bedroom.mp4',
  },
  {
    id: 'lib-flow-reveal',
    title: 'Evening light reveal across glazed corner',
    projectSlug: 'reflecting-court',
    room: 'exterior',
    type: 'exterior',
    materials: ['basalt', 'timber', 'glass'],
    tags: ['exterior', 'light', 'glazing', 'timber', 'pool', 'courtyard', 'stair', 'dusk'],
    provenance: 'CONCEPT STUDY · GOOGLE FLOW AI',
    caption: 'Warm interior stair and living volume illuminated beneath a deep timber overhang.',
    image: './assets/posters/flow/reveal.jpg',
    video: './assets/video/flow/reveal.mp4',
  },
  {
    id: 'lib-flow-approach',
    title: 'Stepping stones along the reflecting pool',
    projectSlug: 'reflecting-court',
    room: 'exterior',
    type: 'landscape',
    materials: ['basalt', 'stone', 'timber'],
    tags: ['approach', 'pool', 'landscape', 'threshold', 'pivot', 'entry', 'stone', 'courtyard'],
    provenance: 'CONCEPT STUDY · GOOGLE FLOW AI',
    caption: 'Threshold sequence tracking the water edge toward the tall timber pivot entrance.',
    image: './assets/posters/flow/approach.jpg',
    video: './assets/video/flow/approach.mp4',
  },
  {
    id: 'lib-flow-orbit',
    title: 'Façade junction of stone mass & glass bay',
    projectSlug: 'reflecting-court',
    room: 'exterior',
    type: 'architecture',
    materials: ['basalt', 'stone', 'glass'],
    tags: ['orbit', 'facade', 'architecture', 'stone', 'glass', 'cantilever', 'overhang'],
    provenance: 'CONCEPT STUDY · GOOGLE FLOW AI',
    caption: 'Cantilevered upper floor meeting grounded stone piers and corner glazing.',
    image: './assets/posters/flow/orbit.jpg',
    video: './assets/video/flow/orbit.mp4',
  },
  {
    id: 'lib-flow-pavilion',
    title: 'Horizontal courtyard pavilion study',
    projectSlug: 'reflecting-court',
    room: 'exterior',
    type: 'pavilion',
    materials: ['stone', 'glass', 'basalt'],
    tags: ['pavilion', 'horizontal', 'pool', 'minimal', 'landscape', 'courtyard', 'calm'],
    provenance: 'SEPARATE CONCEPT · GOOGLE FLOW AI',
    caption: 'Separate architectural pavilion study with horizontal bays mirroring into still water.',
    image: './assets/posters/flow/pavilion.jpg',
    video: './assets/video/flow/pavilion.mp4',
  },
];

export function matchLibraryItems(items, { query = '', room = 'all', material = 'all' } = {}) {
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !['the', 'and', 'with', 'for', 'room', 'space', 'that', 'this', 'want'].includes(t));

  const base = items.filter((item) => {
    if (room !== 'all' && item.room !== room) return false;
    if (material !== 'all' && !item.materials.includes(material)) return false;
    return true;
  });

  if (!tokens.length) return base;

  const scored = base
    .map((item) => {
      const haystack = [item.title, item.caption, item.room, item.type, ...item.materials, ...item.tags].join(' ').toLowerCase();
      const hits = tokens.reduce((acc, tok) => acc + (haystack.includes(tok) ? 1 : 0), 0);
      return { item, hits };
    })
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  if (tokens.length > 1) {
    const strong = scored.filter((x) => x.hits >= 2);
    if (strong.length) return strong.map((x) => x.item);
  }
  return scored.map((x) => x.item);
}
