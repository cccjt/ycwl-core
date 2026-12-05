import { Badge, Button } from 'antd'
import { XIcon } from '../../components/x-icon'

/** 消息入口：保留未读数占位，业务侧可替换为真实轮询。 */
export function AdminUserNews({ count = 0 }: { count?: number }) {
  return (
    <Badge count={count} size="small" className="admin-layout-user-news">
      <Button type="text" shape="circle" aria-label="消息">
        <XIcon name="ep:bell" size={18} />
      </Button>
    </Badge>
  )
}

export default AdminUserNews
