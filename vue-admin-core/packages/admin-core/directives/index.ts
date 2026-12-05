import type { App, Directive } from 'vue'
import copy from './copy'
import longpress from './longpress'
import debounce from './debounce'
import { auth, role } from './auth'
import type { AuthContextType } from '../utils/permission'
import { setupAuthContext } from '../utils/permission'

// 自定义指令
const directives: Record<string, Directive> = {
  copy,
  longpress,
  debounce,
  auth,
  role,
}

export const installDirective = (app: App<Element>, ctx: AuthContextType) => {
  Object.keys(directives).forEach((key) => {
    app.directive(key, directives[key])
  })
  setupAuthContext(ctx)
}
