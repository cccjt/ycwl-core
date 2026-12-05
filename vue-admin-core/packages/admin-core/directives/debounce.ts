import type { DirectiveBinding } from 'vue'

interface DebounceElement extends HTMLElement {
  _handler: () => void
}

export default {
  mounted: function (el: DebounceElement, binding: DirectiveBinding<() => void>) {
    let timer: ReturnType<typeof setTimeout> | null = null
    el._handler = () => {
      if (timer) {
        clearTimeout(timer)
      }
      timer = setTimeout(() => {
        binding.value()
      }, 1000)
    }
    el.addEventListener('keyup', el._handler)
  },
  unmounted(el: DebounceElement) {
    el.removeEventListener('keyup', el._handler)
  },
}
