import { VxeUI } from 'vxe-table'
import { ElMessageBox } from 'element-plus'

const options = {
  style: {},
  className: 'x-cell-text cursor-pointer line-clamp-4',
}
const phoneStyle = {
  minWidth: '400px',
  height: '700px',
}
const customStyle = {
  minWidth: '800px',
}
const showContent = (content: string, type = '') => {
  ElMessageBox({
    title: '',
    message: `<div class="whitespace-pre-line">${content}</div>`,
    dangerouslyUseHTMLString: true,
    showConfirmButton: false,
    draggable: true,
    customStyle: type === 'phone' ? phoneStyle : customStyle,
  })
}
// 图片渲染
VxeUI.renderer.add('XText', {
  // 默认显示模板
  renderTableDefault(_renderOpts, params) {
    const { row, column } = params
    const content = row[column.field]
    return (
      <div onClick={() => showContent(content)} {...options}>
        {content}
      </div>
    )
  },
})

VxeUI.renderer.add('phone', {
  // 默认显示模板
  renderTableDefault(_renderOpts, params) {
    const { row, column } = params
    console.log(column)
    const content = row[column.field]
    return <div v-html={content} onClick={() => showContent(content, 'phone')} {...options}></div>
  },
})
