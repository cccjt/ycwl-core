import type { CSSProperties } from 'react'

export interface XColorViewProps {
  /** 色块尺寸 */
  size?: number
  className?: string
  style?: CSSProperties
}

/**
 * 主题色阶预览：左侧 9 级 dark、右侧 9 级 light。
 * 与 Vue 版一样只读取 CSS 变量，便于在主题设置面板里做校验。
 */
export function XColorView(props: XColorViewProps) {
  const { size = 28, className = '', style } = props
  const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9]

  return (
    <div className={`x-color-view-row${className ? ` ${className}` : ''}`} style={style}>
      {levels.map((level) => (
        <div
          key={`dark-${level}`}
          className="x-color-view"
          style={{ width: size, height: size, backgroundColor: `var(--el-color-primary-dark-${level})` }}
        >
          {level}
        </div>
      ))}
      {levels.map((level) => (
        <div
          key={`light-${level}`}
          className="x-color-view"
          style={{ width: size, height: size, backgroundColor: `var(--el-color-primary-light-${level})` }}
        >
          {level}
        </div>
      ))}
    </div>
  )
}

export default XColorView
