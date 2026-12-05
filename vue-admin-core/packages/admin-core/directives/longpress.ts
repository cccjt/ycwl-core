import type { DirectiveBinding, VNode } from 'vue'

interface LongpressElement extends HTMLElement {
  $value: (e: Event | null) => void
  handler: () => void
}

export default {
  mounted: function (el: LongpressElement, binding: DirectiveBinding<(e: Event | null) => void>, vNode: VNode) {
    if (typeof binding.value !== 'function') {
      throw 'callback must be a function'
    }
    // 定义变量
    let pressTimer: ReturnType<typeof setTimeout> | null = null
    // 创建计时器（ 2秒后执行函数 ）
    const start = (e: Event) => {
      if (e.type === 'click' && (e as MouseEvent).button !== 0) {
        return
      }
      if (pressTimer === null) {
        pressTimer = setTimeout(() => {
          handler(null)
        }, 2000)
      }
    }
    // 取消计时器
    const cancel = (e: Event) => {
      if (pressTimer !== null) {
        clearTimeout(pressTimer)
        pressTimer = null
      }
    }
    // 运行函数
    const handler = (e: Event | null) => {
      binding.value(e)
    }
    // 添加事件监听器
    el.addEventListener('mousedown', start)
    el.addEventListener('touchstart', start)
    // 取消计时器
    el.addEventListener('click', cancel)
    el.addEventListener('mouseout', cancel)
    el.addEventListener('touchend', cancel)
    el.addEventListener('touchcancel', cancel)
  },
  // 当传进来的值更新的时候触发
  updated(el: LongpressElement, { value }: DirectiveBinding<(e: Event | null) => void>) {
    el.$value = value
  },
  // 指令与元素解绑的时候，移除事件绑定
  unmounted(el: LongpressElement) {
    el.removeEventListener('click', el.handler)
  },
}
