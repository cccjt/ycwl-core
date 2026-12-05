import { IDomEditor, IButtonMenu } from '@wangeditor/editor'

class MyButtonMenu implements IButtonMenu {
  title: string
  tag: string
  iconSvg: string

  constructor() {
    this.title = 'AI 助手'
    this.tag = 'button'
    this.iconSvg =
      '<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="16" height="16"><path d="M832 64H192c-70.7 0-128 57.3-128 128v640c0 70.7 57.3 128 128 128h640c70.7 0 128-57.3 128-128V192c0-70.7-57.3-128-128-128zM280 766.9V638.3l135.2-92.7c6.4-4.4 15.2-2.8 19.6 3.7 4.4 6.4 2.8 15.2-3.7 19.6L318.2 651l156.7 115.9c6.4 4.7 7.7 13.6 3 20-4.8 6.4-13.7 7.7-20 3L280 766.9zm467.7-209.2l-39.6 38.6 9.4 54.6c1.6 9.1-8 16.2-15.9 11.8l-49.3-25.8-49.3 25.8c-8 4.3-17.5-2.7-15.9-11.8l9.4-54.6-39.6-38.6c-6.4-6.3-2.9-17.3 6-18.7l54.8-8 24.6-49.7c4-8.1 15.6-8.1 19.6 0l24.6 49.7 54.8 8c8.9 1.4 12.4 12.4 6 18.7zM304 416c0-61.9 50.1-112 112-112s112 50.1 112 112-50.1 112-112 112-112-50.1-112-112zm224 208c0-17.7 14.3-32 32-32s32 14.3 32 32-14.3 32-32 32-32-14.3-32-32zm128-208c0-61.9 50.1-112 112-112s112 50.1 112 112-50.1 112-112 112-112-50.1-112-112z" fill="#1890ff"/></svg>'
  }

  getValue(editor: IDomEditor): string | boolean {
    return false
  }

  isActive(editor: IDomEditor): boolean {
    return false
  }

  isDisabled(editor: IDomEditor): boolean {
    return false
  }

  async exec(editor: IDomEditor, value: string | boolean) {
    try {
      // 触发编辑器的自定义事件
      editor.emit('aiBtnEvent', {
        html: editor.getHtml(),
      })
    } catch (error) {
      console.error('AI 指令发送失败:', error)
    }
  }
}

export const myAiBtnToolConf = {
  key: 'myAiBtnTool',
  factory() {
    return new MyButtonMenu()
  },
}
