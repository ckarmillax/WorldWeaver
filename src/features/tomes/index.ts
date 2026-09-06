// tomes_of_creation/index.ts — porta pública do módulo (Tomos da Criação).
// Codex Mundus: worlds, cartography, calendario, ecossistário/herbario
// Codex Culturae: cultures, literario
// Codex Naturae: bestiário
// Codex Arcanum: glossary
// Codex Artificii: monetario

// Submenus
export { default as TomesSubMenu } from '@/features/tomes/TomesSubMenu';
export { default as EcossistarioSubMenu } from '@/features/tomes/EcossistarioSubMenu';
export { default as BiomesSubMenu } from '@/features/tomes/BiomesSubMenu';

// Codex Mundus — Worlds
export { default as WorldsSubMenu } from '@/features/tomes/worlds/WorldsSubMenu';
export { default as WorldCreator } from '@/features/tomes/worlds/WorldCreator';
export { default as WorldViewer } from '@/features/tomes/worlds/WorldViewer';
// Codex Mundus — Cartografário
export { default as CartografarioSubMenu } from '@/features/tomes/cartography/CartografarioSubMenu';
export { default as MapCreator } from '@/features/tomes/cartography/MapCreator';
export { default as MapViewer } from '@/features/tomes/cartography/MapViewer';
// Codex Mundus — Calendário
export { default as CalendarioSubMenu } from '@/features/tomes/calendario/CalendarioSubMenu';
export { default as CalendarCreator } from '@/features/tomes/calendario/CalendarCreator';
export { default as CalendarViewer } from '@/features/tomes/calendario/CalendarViewer';
export { default as TimeCreator } from '@/features/tomes/calendario/TimeCreator';
export { default as TimeViewer } from '@/features/tomes/calendario/TimeViewer';
export { default as EventCreator } from '@/features/tomes/calendario/EventCreator';
export { default as EventViewer } from '@/features/tomes/calendario/EventViewer';
export { default as ChronologicalEventViewer } from '@/features/tomes/calendario/ChronologicalEventViewer';
// Codex Mundus — Herbário
export { default as HerbarioSubMenu } from '@/features/tomes/herbario/HerbarioSubMenu';
export { default as PlantCreator } from '@/features/tomes/herbario/PlantCreator';
export { default as HerbariumCreator } from '@/features/tomes/herbario/HerbariumCreator';
export { default as HerbariumViewer } from '@/features/tomes/herbario/HerbariumViewer';
export { default as HerbariumDetailViewer } from '@/features/tomes/herbario/HerbariumDetailViewer';
// Codex Mundus — Ecossistário/Biomas
export { default as BiomeCreator } from '@/features/tomes/BiomeCreator';
export { default as BiomeViewer } from '@/features/tomes/BiomeViewer';
// Codex Culturae — Culturas
export { default as CulturesSubMenu } from '@/features/tomes/cultures/CulturesSubMenu';
export { default as CultureCreator } from '@/features/tomes/cultures/CultureCreator';
export { default as CultureViewer } from '@/features/tomes/cultures/CultureViewer';
// Codex Culturae — Literário
export { default as LiterarioSubMenu } from '@/features/tomes/literario/LiterarioSubMenu';
export { default as ObraCreator } from '@/features/tomes/literario/ObraCreator';
export { default as ObraViewer } from '@/features/tomes/literario/ObraViewer';
// Codex Naturae — Bestiário
export { default as BestiarioSubMenu } from '@/features/tomes/bestiario/BestiarioSubMenu';
export { default as CreatureCreator } from '@/features/tomes/bestiario/CreatureCreator';
export { default as CreatureViewer } from '@/features/tomes/bestiario/CreatureViewer';
// Codex Arcanum — Glossário
export { default as GlossarySubMenu } from '@/features/tomes/glossary/GlossarySubMenu';
export { default as GlossaryCreator } from '@/features/tomes/glossary/GlossaryCreator';
export { default as GlossaryViewer } from '@/features/tomes/glossary/GlossaryViewer';
// Codex Artificii — Monetário
export { default as MonetarioSubMenu } from '@/features/tomes/monetario/MonetarioSubMenu';
export { default as CurrencyCreator } from '@/features/tomes/monetario/CurrencyCreator';
export { default as CurrencyViewer } from '@/features/tomes/monetario/CurrencyViewer';
// Codex Arcanum — Boticário (poções/venenos/elixires)
export { default as ApotecaSubMenu } from '@/features/tomes/apoteca/ApotecaSubMenu';
// Codex Arcanum — Alquimiário (materiais + receitas)
export { default as AlquimiarioSubMenu } from '@/features/tomes/alquimiario/AlquimiarioSubMenu';
// Codex Arcanum — Relicário (artefatos & relíquias)
export { default as RelicarioSubMenu } from '@/features/tomes/relicario/RelicarioSubMenu';
