import type { App } from 'vue'

export interface InstallDirectiveOptions {
  getPermissions: () => string[]
  getRoleKey: () => string
}

export function installDirective(app: App, options: InstallDirectiveOptions): void
