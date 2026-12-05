import { Button } from 'antd'
import { useNavigate } from 'react-router-dom'

export interface Page404Props {
  /** 自定义返回行为；不传则跳转 '/' */
  onBackHome?: () => void
}

/** 404 页：整页高度、居中布局，与 Vue 版 Page404 一致。 */
export function Page404({ onBackHome }: Page404Props) {
  const navigate = useNavigate()

  return (
    <div className="not-found">
      <div className="not-found__content">
        <h1>404</h1>
        <p>抱歉，您访问的页面不存在</p>
        <Button type="primary" onClick={() => (onBackHome ? onBackHome() : navigate('/'))}>
          返回首页
        </Button>
      </div>
    </div>
  )
}

export default Page404
