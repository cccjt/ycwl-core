import type { App } from 'vue'

export interface InstallDirectiveOptions {
  getPermissions: () => string[]
  getRoleKey: () => string
}

export interface ResolverResult {
  name: string
  from: string
  sideEffects?: string
}

export function YcAdminCoreResolver(): (componentName: string) => ResolverResult | undefined
export function YcAdminCoreAutoImportResolver(): (name: string) => ResolverResult | undefined
export function installDirective(app: App, options: InstallDirectiveOptions): void
