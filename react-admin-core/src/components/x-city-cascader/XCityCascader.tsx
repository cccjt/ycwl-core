import { Cascader } from 'antd'
import type { CSSProperties } from 'react'
import { useMemo } from 'react'
import rawData from 'province-city-china/dist/level.json'

interface ProvinceNode {
  code: string
  name: string
  children?: ProvinceNode[]
}

interface CascaderOption {
  value: string
  label: string
  children?: CascaderOption[]
}

const areaData = rawData as unknown as ProvinceNode[]

/** 把省市县数据转成 antd Cascader 的 options；同时保留 name↔code 两级索引。 */
const buildOptions = (nodes: ProvinceNode[]): CascaderOption[] =>
  nodes.map((node) => ({
    value: node.code,
    label: node.name,
    children: node.children?.length ? buildOptions(node.children) : undefined,
  }))

const findNodeByCode = (nodes: ProvinceNode[] | undefined, code: string): ProvinceNode | undefined =>
  nodes?.find((node) => node.code === code)

/**
 * 通过 code 链取名称链：antd Cascader 的 value 是 code 数组，
 * 业务侧仍按 Vue 版的「省/市/区名称数组」使用。
 */
const codesToNames = (codes: (string | number)[]): string[] => {
  const names: string[] = []
  let nodes: ProvinceNode[] | undefined = areaData
  for (const code of codes) {
    const node: ProvinceNode | undefined = findNodeByCode(nodes, String(code))
    if (!node) break
    names.push(node.name)
    nodes = node.children
  }
  return names
}

/** 通过名称链取 code 链：用于回显外部传入的名称数组。 */
const namesToCodes = (names: string[]): string[] => {
  const codes: string[] = []
  let nodes: ProvinceNode[] | undefined = areaData
  for (const name of names) {
    const node: ProvinceNode | undefined = nodes?.find((item) => item.name === name)
    if (!node) break
    codes.push(node.code)
    nodes = node.children
  }
  return codes
}

export interface XCityCascaderProps {
  /** 省市区名称数组，如 ['广东省','深圳市','南山区'] */
  value?: string[]
  modelValue?: string[]
  /** 是否允许选择任意一级 */
  checkStrictly?: boolean
  placeholder?: string
  disabled?: boolean
  className?: string
  style?: CSSProperties
  /** 选择后返回名称数组，与 Vue 版 emit('change', area) 一致 */
  onChange?: (area: string[]) => void
  onUpdateModelValue?: (area: string[]) => void
}

/**
 * 省市区级联。
 * 外部以「名称数组」为契约（与 Vue 版完全一致），内部按 code 与 Cascader 交互，
 * 避免消费方因为更换 UI 库而改动存量数据。
 */
export function XCityCascader(props: XCityCascaderProps) {
  const { checkStrictly = false, placeholder = '请选择省市区', disabled, className = '', style, onChange, onUpdateModelValue } = props
  const value = props.value ?? props.modelValue ?? []

  const options = useMemo(() => buildOptions(areaData), [])
  // 名称链转 code 链是纯计算且数据量很小，直接算，避免依赖数组里的派生表达式。
  const cascaderValue = namesToCodes(value)

  const handleChange = (next: (string | number)[] | undefined) => {
    const area = codesToNames(next || [])
    onChange?.(area)
    onUpdateModelValue?.(area)
  }

  return (
    <Cascader
      className={`x-city-cascader w-full${className ? ` ${className}` : ''}`}
      style={{ width: '100%', ...style }}
      options={options}
      value={cascaderValue}
      onChange={handleChange}
      allowClear
      changeOnSelect={checkStrictly}
      placeholder={placeholder}
      disabled={disabled}
      showSearch
    />
  )
}

export default XCityCascader
