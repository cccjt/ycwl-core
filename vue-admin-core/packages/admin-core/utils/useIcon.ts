import { h } from 'vue'
import type { VNode, Component } from 'vue'
import XIcon from '../components/x-icon/index'

type IconProps = { name: string } & Record<string, unknown>

export const useIcon = (props: string | IconProps): VNode => {
  const component = XIcon as unknown as Component
  return h(component, typeof props === 'string' ? ({ name: props } satisfies IconProps) : props)
}
