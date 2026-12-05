// 导入默认的语言
import zhCN from 'vxe-pc-ui/lib/language/zh-CN'
// 导入主题变量，也可以重写主题变量
import 'vxe-table/lib/style.css'
import 'vxe-pc-ui/lib/style.css'
import { VxeColgroup, VxeColumn, VxeGlobalConfig, VxeGrid, VxeTable, VxeToolbar, VxeUI } from 'vxe-table'
import { VxeButtonGroup, VxeForm, VxeInput, VxeModal, VxePager, VxeSelect, VxeTooltip } from 'vxe-pc-ui'
import { App } from 'vue'
import { setupElementPlus } from './elementPlus'
import VxeUIPluginRenderElement from '@vxe-ui/plugin-render-element'
import { tableResponse } from '../components/x-table/options'

export const XTableConfig: VxeGlobalConfig = {
  // 全局尺寸，可选值：medium/small/mini/null（继承父级）
  size: null, // 全局尺寸
  // 全局 zIndex 起始值，如果项目的的 z-index 样式值过大时就需要跟随设置更大，避免被遮挡
  // zIndex: 999, // 全局 zIndex
  // 版本号，对于某些带数据缓存的功能有用到，上升版本号可以用于重置数据
  // 全局 loading 状态
  // 全局 loading 提示内容，如果为 null 则不显示文本
  // 国际化配置
  // i18n: (key) => zhCN[key] || key, // 使用自定义的国际化
  // 表格相关配置
  table: {
    showHeader: true, // 是否显示表头
    autoResize: true, // 是否自动监听父元素变化重新计算表格
    // minHeight: 144, // 表格最小高度
    // keepSource: false, // 是否保留源数据
    // showOverflow: 'tooltip', // 内容溢出时是否显示省略号
    // size: null, // 表格尺寸
    stripe: true, // 是否斑马纹
    border: false, // 是否显示边框
    round: false, // 是否圆角边框
    emptyText: '暂无数据', // 空数据时显示文本
    // emptyRender: {
    //   name: '', // 空数据渲染器
    // },
    rowConfig: {
      keyField: '_X_ROW_KEY', // 行数据的唯一主键字段名
      isCurrent: false, // 是否高亮当前行
      isHover: false, // 是否高亮鼠标移入的行
    },
    resizeConfig: {
      // 列宽调整相关配置
      refreshDelay: 20, // 刷新延迟（毫秒）
    },
    resizableConfig: {
      dragMode: 'auto', // 拖拽模式
      showDragTip: true, // 是否显示拖拽提示
      isSyncAutoHeight: true, // 是否同步自动高度
      isSyncAutoWidth: true, // 是否同步自动宽度
      minHeight: 18, // 最小高度
    },
    radioConfig: {
      trigger: 'default', // 单选框触发方式
      strict: true, // 是否严格模式
      reserve: false, // 是否保留选中状态
    },
    rowDragConfig: {
      showIcon: true, // 是否显示拖拽图标
      animation: true, // 是否启用动画
      showGuidesStatus: true, // 是否显示拖拽指示线
      showDragTip: true, // 是否显示拖拽提示
    },
    columnDragConfig: {
      showIcon: true, // 是否显示拖拽图标
      animation: true, // 是否启用动画
      showGuidesStatus: true, // 是否显示拖拽指示线
      showDragTip: true, // 是否显示拖拽提示
    },
    checkboxConfig: {
      trigger: 'default', // 复选框触发方式
      strict: true, // 是否严格模式
      reserve: false, // 是否保留选中状态
      highlight: false, // 是否高亮选中行
      range: false, // 是否开启复选框范围选择
    },
    tooltipConfig: {
      enterable: true, // 鼠标是否可进入提示框
    },
    validConfig: {
      showMessage: true, // 校验不通过时是否显示消息
      autoClear: true, // 是否自动清除校验提示
      autoPos: true, // 是否自动定位校验提示
      msgMode: 'single', // 校验消息模式
      theme: 'beautify', // 校验消息主题
    },
    columnConfig: {
      resizable: true, // 每一列是否启用列宽调整
      isHover: false, // 鼠标移到列时是否高亮
      autoOptions: {
        isCalcHeader: true, // 是否自动计算表头
        isCalcBody: true, // 是否自动计算表体
        isCalcFooter: true, // 是否自动计算表尾
      },
      maxFixedSize: 4, // 最大固定列数
    },
    cellConfig: {
      padding: true, // 单元格是否有内边距
    },
    headerCellConfig: {
      height: 'unset', // 表头单元格高度
    },
    footerCellConfig: {
      height: 'unset', // 表尾单元格高度
    },
    menuConfig: {
      // visibleMethod: () => true, // 自定义菜单可见方法
    },
    customConfig: {
      enabled: false, // 是否启用自定义列
      allowVisible: true, // 是否允许显示/隐藏列
      allowResizable: true, // 是否允许调整列宽
      allowFixed: true, // 是否允许固定列
      allowSort: true, // 是否允许排序
      showFooter: true, // 是否显示表尾
      placement: 'top-right', // 自定义列弹窗位置
      storage: false, // 是否本地存储
      storeOptions: {
        visible: true, // 是否存储列显示状态
        resizable: true, // 是否存储列宽
        sort: true, // 是否存储排序
        fixed: true, // 是否存储固定列
        aggFunc: false, // 是否存储聚合函数
      },
      autoAggGroupValues: false, // 是否自动聚合分组值
      // checkMethod: () => true, // 自定义勾选方法
      modalOptions: {
        showMaximize: true, // 是否显示最大化按钮
        mask: true, // 是否显示遮罩
        lockView: true, // 是否锁定视图
        resize: true, // 是否允许调整大小
        escClosable: true, // 是否允许Esc关闭
      },
      drawerOptions: {
        mask: true, // 是否显示遮罩
        lockView: true, // 是否锁定视图
        escClosable: true, // 是否允许Esc关闭
        resize: true, // 是否允许调整大小
      },
    },
    sortConfig: {
      remote: true, // 是否服务端排序
      trigger: 'default', // 排序触发方式
      orders: ['asc', 'desc', null], // 排序顺序
      showIcon: true, // 是否显示排序图标
      allowClear: true, // 是否允许清除排序
      allowBtn: true, // 是否显示排序按钮
      iconLayout: 'vertical', // 排序图标布局
    },
    filterConfig: {
      remote: true, // 是否服务端筛选
      destroyOnClose: false, // 关闭时是否销毁
      isEvery: false, // 是否每列都筛选
      showIcon: true, // 是否显示筛选图标
    },
    aggregateConfig: {
      padding: true, // 是否有内边距
      rowField: 'id', // 行主键字段
      parentField: '_X_ROW_PARENT_KEY', // 父级字段
      childrenField: '_X_ROW_CHILDREN', // 子级字段
      mapChildrenField: '_X_ROW_CHILD_LIST', // 子级映射字段
      indent: 20, // 缩进
      showIcon: true, // 是否显示图标
      maxGroupSize: 4, // 最大分组数
      showAggFuncTitle: true, // 是否显示聚合函数标题
    },
    treeConfig: {
      padding: true, // 是否有内边距
      rowField: 'id', // 行主键字段
      parentField: 'parentId', // 父级字段
      childrenField: 'children', // 子级字段
      hasChildField: 'hasChild', // 是否有子节点字段
      mapChildrenField: '_X_ROW_CHILD', // 子级映射字段
      indent: 20, // 缩进
      showIcon: true, // 是否显示图标
    },
    expandConfig: {
      trigger: 'default', // 展开触发方式
      showIcon: true, // 是否显示展开图标
      mode: 'fixed', // 展开模式
    },
    editConfig: {
      mode: 'cell', // 编辑模式
      showIcon: true, // 是否显示编辑图标
      showAsterisk: true, // 是否显示必填星号
      autoFocus: true, // 是否自动聚焦
    },
    exportConfig: {
      _typeMaps: {
        csv: 1, // 支持csv导出
        html: 1, // 支持html导出
        xml: 1, // 支持xml导出
        txt: 1, // 支持txt导出
      },
    },
    mouseConfig: {
      extension: true, // 是否启用鼠标扩展
    },
  },
  // 网格相关配置
  grid: {
    border: true,
    stripe: true,
    rowConfig: {
      isHover: true,
      isCurrent: true,
    },
    size: null, // 网格尺寸
    zoomConfig: {
      escRestore: true, // 是否允许Esc还原
    },
    formConfig: {
      enabled: true, // 是否启用表单
    },
    toolbarConfig: {
      enabled: true, // 是否启用工具栏
      perfect: false, // 是否使用完美工具栏样式
    },
    pagerConfig: {
      enabled: true,
      currentPage: 1,
      pageSize: 10,
      align: 'center', // 分页对齐方式
      border: false, // 是否带边框
      background: false, // 是否带背景颜色
      perfect: false, // 是否使用完美分页样式
      layouts: ['Total', 'PageCount', 'Home', 'PrevPage', 'Number', 'NextPage', 'End', 'Sizes'], // 自定义布局
      pageSizes: [5, 10, 15, 20, 50], // 每页大小选项列表
      pagerCount: 7, // 显示页码按钮的数量
      loading: false, // 是否显示加载中状态
      total: 0, // 总条数
    },
    proxyConfig: {
      enabled: true, // 是否启用代理
      autoLoad: true, // 是否自动加载
      showLoading: true, // 是否显示加载中
      showResponseMsg: true, // 是否显示响应消息
      showActionMsg: true, // 是否显示操作消息
      response: {
        ...tableResponse,
      },
    },
  },
  // 工具栏相关配置
  toolbar: {
    size: null, // 工具栏尺寸
    import: {},
    export: {},
    buttons: [], // 自定义按钮
  },
  // 弹窗相关配置
  modal: {
    width: 800, // 窗口宽度
    height: 600, // 窗口高度
    minWidth: 460, // 最小宽度
    minHeight: 320, // 最小高度
    showZoom: true, // 是否显示最大化与还原按钮
    resize: true, // 是否允许调整窗口大小
    marginSize: 0, // 拖动界限范围
    remember: false, // 是否记忆窗口状态
    destroyOnClose: true, // 关闭时销毁内容
    storage: false, // 是否启用本地保存
    transfer: true, // 是否插入于 body 内
    showFooter: false, // 是否显示底部
    mask: true, // 是否显示遮罩层
    maskClosable: true, // 是否允许点击遮罩层关闭
    escClosable: true, // 是否允许按 Esc 键关闭
  },
}

export const setupVxeTable = (app: App<Element>, options: VxeGlobalConfig = {}) => {
  VxeUI.setI18n('zh-CN', zhCN)
  VxeUI.setLanguage('zh-CN')
  VxeUI.setConfig({
    ...XTableConfig,
    ...options,
  })
  // https://vxeui.com/other4/#/plugin-render-element/start/table/npmInstall
  VxeUI.use(VxeUIPluginRenderElement)

  // 注册组件到 VxeUI 注册表，确保 VxeGrid 能识别它们
  VxeUI.component(VxeModal)
  VxeUI.component(VxePager)
  VxeUI.component(VxeForm)
  VxeUI.component(VxeInput)
  VxeUI.component(VxeButtonGroup)
  VxeUI.component(VxeTooltip)
  VxeUI.component(VxeSelect)

  app.use(VxeModal)
  app.use(VxeTable)
  app.use(VxeColumn)
  app.use(VxeColgroup)
  app.use(VxeGrid)
  app.use(VxeToolbar)
  app.use(VxePager)
  app.use(VxeForm)
  app.use(VxeInput)
  app.use(VxeButtonGroup)

  setupElementPlus(app)
}
