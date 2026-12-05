import type { App, Plugin } from 'vue'
import XTopSearch from './top-search.vue'

XTopSearch.install = (app: App): void => {
  app.component((XTopSearch.name || 'XTopSearch') as string, XTopSearch)
}

export const XTopSearchComponent = XTopSearch
export { XTopSearch }

export default XTopSearch as typeof XTopSearch & Plugin

export type * from './index.d'
