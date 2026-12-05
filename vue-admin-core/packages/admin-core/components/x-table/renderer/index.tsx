import './dataPicker'
import './dataTimeRangePicker'
import './dict'
import './html'
import './text'
import './img'
import './preview'
import { VxeUI } from 'vxe-table'
import XEUtils from 'xe-utils'

// 自定义全局的格式化处理函数
VxeUI.formats.mixin({
  // 格式精简日期，默认 yyyy-MM-dd HH:mm:ss
  formatDate: {
    tableCellFormatMethod({ cellValue }, format = 'yyyy-MM-dd HH:mm:ss') {
      if (cellValue != null) {
        return XEUtils.toDateString(cellValue, format)
      } else {
        return ''
      }
    },
  },
  // 四舍五入金额，每隔3位逗号分隔，默认2位数
  formatAmount: {
    tableCellFormatMethod({ cellValue }, digits = 2) {
      return XEUtils.commafy(Number(cellValue), { digits })
    },
  },
  // 银行卡
  formatBankcard: {
    tableCellFormatMethod({ cellValue }) {
      return XEUtils.commafy(XEUtils.toValueString(cellValue), { spaceNumber: 4, separator: ' ' })
    },
  },
  // 四舍五入,默认两位数
  formatFixedNumber: {
    tableCellFormatMethod({ cellValue }, digits = 2) {
      return XEUtils.toFixed(XEUtils.round(cellValue, digits), digits)
    },
  },
  // 四舍五入,默认两位数
  formatSize: {
    tableCellFormatMethod({ cellValue }, digits = 0) {
      const unitArr = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
      const srcSize = parseFloat(cellValue)
      const index = Math.floor(Math.log(srcSize) / Math.log(1024))
      const size = srcSize / Math.pow(1024, index)
      return XEUtils.toFixed(XEUtils.floor(size, 2), 2) + ' ' + unitArr[digits]
    },
  },
})
