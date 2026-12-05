import { VxeUI } from 'vxe-table'
import { message } from '../../../utils/Message'

const options = {
  style: {},
  className: 'x-cell-text cursor-pointer line-clamp-4',
}

// 图片渲染
VxeUI.renderer.add('XHtml', {
  // 默认显示模板
  renderTableDefault(_renderOpts, params) {
    const { row, column } = params
    const content = row[column.field]
    return <div v-html={content} onClick={() => message.htmlContent(content)} {...options}></div>
  },
})
