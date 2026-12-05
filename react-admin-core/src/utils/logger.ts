const isArray = function (obj: unknown): obj is unknown[] {
  return Array.isArray(obj)
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

/** 彩色控制台输出，行为与 Vue 版 Logger 完全一致。 */
export const Logger = {
  typeColor(type: string) {
    let color: string
    switch (type) {
      case 'primary':
        color = '#2d8cf0'
        break
      case 'success':
        color = '#19be6b'
        break
      case 'info':
        color = '#909399'
        break
      case 'warn':
        color = '#ff9900'
        break
      case 'error':
        color = '#f03f14'
        break
      default:
        color = '#35495E'
        break
    }
    return color
  },
  print(type = 'default', text: unknown, back = false) {
    if (isRecord(text) || isArray(text)) {
      if (isArray(text)) {
        console.table(text)
      } else {
        console.dir(text)
      }
      return
    }
    const msg = String(text)
    if (back) {
      console.log(`%c ${msg} `, `background:${Logger.typeColor(type)}; padding: 2px; border-radius: 4px; color: #fff;`)
    } else {
      console.log(
        `%c ${msg} `,
        `border: 1px solid ${Logger.typeColor(type)};
        padding: 2px; border-radius: 4px;
        color: ${Logger.typeColor(type)};`,
      )
    }
  },

  printBack(type = 'primary', text: unknown) {
    this.print(type, text, true)
  },

  pretty(type = 'primary', title: string, text: unknown) {
    if (typeof text === 'object') {
      console.group('Console Group', title)
      console.log(
        `%c ${title}`,
        `background:${Logger.typeColor(type)};border:1px solid ${Logger.typeColor(type)};
        padding: 1px; border-radius: 4px; color: #fff;`,
      )
      if (isArray(text)) {
        console.table(text)
      } else {
        console.dir(text)
      }
      console.groupEnd()
      return
    }
    console.log(
      `%c ${title} %c ${text} %c`,
      `background:${Logger.typeColor(type)};border:1px solid ${Logger.typeColor(type)};
      padding: 1px; border-radius: 4px 0 0 4px; color: #fff;`,
      `border:1px solid ${Logger.typeColor(type)};
      padding: 1px; border-radius: 0 4px 4px 0; color: ${Logger.typeColor(type)};`,
      'background:transparent',
    )
  },

  prettyPrimary(title: string, ...text: unknown[]) {
    text.forEach((t) => this.pretty('primary', title, t))
  },

  prettySuccess(title: string, ...text: unknown[]) {
    text.forEach((t) => this.pretty('success', title, t))
  },

  prettyWarn(title: string, ...text: unknown[]) {
    text.forEach((t) => this.pretty('warn', title, t))
  },

  prettyError(title: string, ...text: unknown[]) {
    text.forEach((t) => this.pretty('error', title, t))
  },

  prettyInfo(title: string, ...text: unknown[]) {
    text.forEach((t) => this.pretty('info', title, t))
  },
}
