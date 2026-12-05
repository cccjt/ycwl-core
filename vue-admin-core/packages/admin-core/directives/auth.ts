import type { App, Directive } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { checkAuthPermiss, checkRolePermiss } from '../utils/permission'

export const auth: Directive = {
  mounted(el: HTMLElement, binding: any) {
    const { value } = binding
    if (!checkAuthPermiss(value) && el?.parentNode) {
      el.parentNode.removeChild(el)
    }
  },
}

export const role: Directive = {
  mounted(el: HTMLElement, binding: any) {
    const { value } = binding
    if (!checkRolePermiss(value) && el.parentNode) {
      el.parentNode.removeChild(el)
    }
  },
}
