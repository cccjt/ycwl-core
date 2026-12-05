import { vi } from 'vitest'

/**
 * jsdom 缺少 antd 依赖的几个浏览器 API：
 * matchMedia（响应式）、ResizeObserver（表格/溢出检测）、
 * requestAnimationFrame 已有，无需补。
 */
if (typeof window !== 'undefined') {
  if (!window.matchMedia) {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }),
    })
  }

  if (!(window as unknown as Record<string, unknown>).ResizeObserver) {
    class ResizeObserverStub {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    ;(window as unknown as Record<string, unknown>).ResizeObserver = ResizeObserverStub
    ;(globalThis as unknown as Record<string, unknown>).ResizeObserver = ResizeObserverStub
  }
}
