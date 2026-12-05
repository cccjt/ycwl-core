import { Badge, Button, Divider, Drawer, Radio, Select, Switch } from 'antd'
import { useState } from 'react'
import { XIcon } from '../../components/x-icon'
import { useAdminLayoutContext } from '../context'
import type { AdminLayoutThemeType, AdminLayoutType } from '../types'

const LAYOUT_OPTIONS: { value: AdminLayoutType; label: string }[] = [
  { value: 'defaults', label: '默认' },
  { value: 'columns', label: '分栏' },
  { value: 'classic', label: '经典' },
  { value: 'transverse', label: '横向' },
]

/** 布局缩略图：用纯 DOM 拼出四种结构的示意。 */
function LayoutThumb({ layout }: { layout: AdminLayoutType }) {
  const bar = (extra?: string) => <div className={`x-layout-thumb__bar ${extra || ''}`} />
  return (
    <div className={`x-layout-thumb x-layout-thumb--${layout}`}>
      {layout === 'defaults' && (
        <>
          <div className="x-layout-thumb__aside" />
          <div className="x-layout-thumb__body">
            {bar('is-header')}
            <div className="x-layout-thumb__main" />
          </div>
        </>
      )}
      {layout === 'columns' && (
        <>
          <div className="x-layout-thumb__aside is-thin" />
          <div className="x-layout-thumb__aside" />
          <div className="x-layout-thumb__body">
            {bar('is-header')}
            <div className="x-layout-thumb__main" />
          </div>
        </>
      )}
      {layout === 'classic' && (
        <div className="x-layout-thumb__body">
          {bar('is-header is-full')}
          <div className="x-layout-thumb__row">
            <div className="x-layout-thumb__aside" />
            <div className="x-layout-thumb__main" />
          </div>
        </div>
      )}
      {layout === 'transverse' && (
        <div className="x-layout-thumb__body">
          {bar('is-header is-full')}
          <div className="x-layout-thumb__main" />
        </div>
      )}
    </div>
  )
}

/**
 * 主题设置抽屉。
 * 字段与 Vue 版 setings.vue 完全一致；布局缩略图改为 DOM 绘制，避免依赖 scss 变量。
 */
export function AdminThemeSetting() {
  const { themeConfig, updateThemeConfig } = useAdminLayoutContext()
  const [open, setOpen] = useState(Boolean(themeConfig.isDrawer))

  const setValue = <K extends keyof AdminLayoutThemeType>(key: K, value: AdminLayoutThemeType[K]) => {
    updateThemeConfig({ [key]: value } as Partial<AdminLayoutThemeType>)
  }

  const setShowLogo = (value: boolean) => updateThemeConfig({ isShowLogo: value, showLogo: value })

  const handleOpen = (value: boolean) => {
    setOpen(value)
    updateThemeConfig({ isDrawer: value })
  }

  const breadcrumbDisabled = ['classic', 'transverse'].includes(themeConfig.layout)

  return (
    <div className="layout-breadcrumb-seting">
      <Badge>
        <Button type="text" shape="circle" onClick={() => handleOpen(true)} aria-label="主题设置">
          <XIcon name="ep:setting" size={18} />
        </Button>
      </Badge>
      <Drawer title="主题编辑" placement="right" width={320} open={open} onClose={() => handleOpen(false)} destroyOnClose>
        <div className="layout-breadcrumb-seting-bar">
          <Divider orientation="center">布局切换</Divider>
          <div className="layout-drawer-content-flex">
            {LAYOUT_OPTIONS.map((option) => (
              <div
                key={option.value}
                className={`layout-drawer-content-item${themeConfig.layout === option.value ? ' drawer-layout-active' : ''}`}
                onClick={() => setValue('layout', option.value)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') setValue('layout', option.value)
                }}
              >
                <LayoutThumb layout={option.value} />
                <span className="layout-drawer-content-item__label">{option.label}</span>
              </div>
            ))}
          </div>

          <Divider orientation="center">界面设置</Divider>
          <div className="layout-breadcrumb-seting-bar-flex">
            <div className="layout-breadcrumb-seting-bar-flex-label">颜色模式</div>
            <Select
              size="small"
              style={{ width: 96 }}
              value={themeConfig.themeStyle}
              onChange={(value) => setValue('themeStyle', value)}
              options={[
                { label: '浅色模式', value: 'light' },
                { label: '深色模式', value: 'dark' },
                { label: '灰色模式', value: 'gray' },
                { label: '色弱模式', value: 'weak' },
              ]}
            />
          </div>

          {['columns', 'defaults'].includes(themeConfig.layout) && (
            <div className="layout-breadcrumb-seting-bar-flex">
              <div className="layout-breadcrumb-seting-bar-flex-label">菜单水平折叠</div>
              <Switch size="small" checked={themeConfig.isCollapse} onChange={(value) => setValue('isCollapse', value)} />
            </div>
          )}

          <div className="layout-breadcrumb-seting-bar-flex">
            <div className="layout-breadcrumb-seting-bar-flex-label">菜单手风琴</div>
            <Switch size="small" checked={themeConfig.isUniqueOpened} onChange={(value) => setValue('isUniqueOpened', value)} />
          </div>

          <div className="layout-breadcrumb-seting-bar-flex">
            <div className="layout-breadcrumb-seting-bar-flex-label">固定 Header</div>
            <Switch size="small" checked={themeConfig.isFixedHeader} onChange={(value) => setValue('isFixedHeader', value)} />
          </div>

          {themeConfig.layout !== 'columns' && (
            <div className="layout-breadcrumb-seting-bar-flex">
              <div className="layout-breadcrumb-seting-bar-flex-label">侧边栏 Logo</div>
              <Switch size="small" checked={themeConfig.isShowLogo} onChange={setShowLogo} />
            </div>
          )}

          <div className="layout-breadcrumb-seting-bar-flex" style={{ opacity: breadcrumbDisabled ? 0.5 : 1 }}>
            <div className="layout-breadcrumb-seting-bar-flex-label">面包屑</div>
            <Switch
              size="small"
              checked={themeConfig.isBreadcrumb}
              disabled={breadcrumbDisabled}
              onChange={(value) => setValue('isBreadcrumb', value)}
            />
          </div>

          <div className="layout-breadcrumb-seting-bar-flex">
            <div className="layout-breadcrumb-seting-bar-flex-label">面包屑图标</div>
            <Switch size="small" checked={themeConfig.isBreadcrumbIcon} onChange={(value) => setValue('isBreadcrumbIcon', value)} />
          </div>

          <div className="layout-breadcrumb-seting-bar-flex">
            <div className="layout-breadcrumb-seting-bar-flex-label">Footer</div>
            <Switch size="small" checked={themeConfig.isFooter} onChange={(value) => setValue('isFooter', value)} />
          </div>

          <Divider orientation="center">其它设置</Divider>
          <div className="layout-breadcrumb-seting-bar-flex">
            <div className="layout-breadcrumb-seting-bar-flex-label">历史菜单</div>
            <Select
              size="small"
              style={{ width: 96 }}
              value={themeConfig.tagsStyle}
              onChange={(value) => setValue('tagsStyle', value)}
              options={[
                { label: '关闭', value: 'hidden' },
                { label: '卡片', value: 'tags-style-one' },
                { label: '灵动', value: 'tags-style-four' },
                { label: '圆滑', value: 'tags-style-five' },
              ]}
            />
          </div>

          <div className="layout-breadcrumb-seting-bar-flex">
            <div className="layout-breadcrumb-seting-bar-flex-label">主页面切换动画</div>
            <Radio.Group
              size="small"
              value={themeConfig.animation}
              onChange={(event) => setValue('animation', event.target.value)}
              options={[
                { label: '左滑', value: 'slide-left' },
                { label: '上滑', value: 'slide-up' },
                { label: '透明', value: 'opacitys' },
                { label: '右滑', value: 'slide-right' },
              ]}
              optionType="button"
            />
          </div>

          <div className="layout-breadcrumb-seting-bar-flex">
            <div className="layout-breadcrumb-seting-bar-flex-label">菜单高亮风格</div>
            <Radio.Group
              size="small"
              value={themeConfig.columnsAsideStyle}
              onChange={(event) => setValue('columnsAsideStyle', event.target.value)}
              options={[
                { label: '圆角', value: 'columns-round' },
                { label: '横条', value: 'columns-card' },
              ]}
              optionType="button"
            />
          </div>
        </div>
      </Drawer>
    </div>
  )
}

export default AdminThemeSetting
