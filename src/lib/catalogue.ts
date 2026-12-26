import type { CategoryId } from '../data/products';

export interface OpenCatalogueDetail {
  filter?: 'all' | CategoryId;
  query?: string;
}

export const OPEN_CATALOGUE_EVENT = 'systemagic:open-catalogue';

/** Opens the full-screen catalogue overlay (the same one the header "Catalogue" button opens). */
export function openCatalogueOverlay(filter: 'all' | CategoryId = 'all', query = '') {
  window.dispatchEvent(
    new CustomEvent<OpenCatalogueDetail>(OPEN_CATALOGUE_EVENT, { detail: { filter, query } }),
  );
}
