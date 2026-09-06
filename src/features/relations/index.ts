/**
 * Teia das Relações — porta pública do módulo.
 */
export * from "./types";
export { default as RelationsModule } from "./RelationsModule";
export { RelationsModule as RelationsModuleNamed } from "./RelationsModule";
export { RelationWeb } from "./components/RelationWeb";
export { useRelations } from "./hooks/useRelations";