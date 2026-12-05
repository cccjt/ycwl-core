import type { PropType } from 'vue'

type UnknownRecord = Record<string, unknown>

type Prop<T> = {
  readonly type: PropType<T>
  readonly required: { readonly type: PropType<T>; readonly required: true }
  def: (value: T) => { type: PropType<T>; default: T }
}

function createProp<T>(type: PropType<T>): Prop<T> {
  return {
    type,
    get required() {
      return { type, required: true as const }
    },
    def(value: T) {
      return { type, default: value }
    },
  }
}

export const propTypes = {
  string: createProp<string>(String as unknown as PropType<string>),
  number: createProp<number>(Number as unknown as PropType<number>),
  bool: createProp<boolean>(Boolean as unknown as PropType<boolean>),
  array: createProp<unknown[]>(Array as unknown as PropType<unknown[]>),
  object: createProp<UnknownRecord>(Object as unknown as PropType<UnknownRecord>),
  func: createProp<(...args: unknown[]) => unknown>(Function as unknown as PropType<(...args: unknown[]) => unknown>),
  oneOf<T>(values: readonly T[]) {
    const type = String as unknown as PropType<T>
    return {
      type,
      get required() {
        return { type, required: true as const }
      },
      def(value: T) {
        return { type: String as unknown as PropType<T>, default: value }
      },
    }
  },
  oneOfType<T>(types: readonly PropType<unknown>[]) {
    const type = types as unknown as PropType<T>
    return {
      type,
      get required() {
        return { type, required: true as const }
      },
      def(value: T) {
        return { type: types as unknown as PropType<T>, default: value }
      },
    }
  },
}
