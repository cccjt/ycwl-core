import { computed, defineComponent, PropType } from 'vue'
import { ElMenu, ElMenuItem, ElSubMenu } from 'element-plus'
import XIcon from '../../components/x-icon'
import { AdminLayoutMenuItem } from '../types'

const renderMenuLabel = (item: AdminLayoutMenuItem) => {
  return (
    <div class="admin-layout-menu__label">
      <div class="admin-layout-menu__label-main">
        {item.meta?.icon ? <XIcon name={item.meta?.icon} class="admin-layout-menu__icon" /> : null}
        <span class="admin-layout-menu__title">{item.meta?.title}</span>
      </div>
    </div>
  )
}

/** 递归过滤掉 children 为空的菜单项 */
const filterEmptyChildrenMenus = (items: AdminLayoutMenuItem[]): AdminLayoutMenuItem[] => {
  return items.filter((item) => {
    if (!item.children) {
      return true
    }
    const filteredChildren = filterEmptyChildrenMenus(item.children)
    return filteredChildren.length > 0
  })
}

const renderMenuNodes = (items: AdminLayoutMenuItem[]) => {
  return filterEmptyChildrenMenus(items).map((item) => {
    if (item.children?.length) {
      return (
        <ElSubMenu index={item.path}>
          {{
            title: () => renderMenuLabel(item),
            default: () => renderMenuNodes(item.children || []),
          }}
        </ElSubMenu>
      )
    }

    return (
      <ElMenuItem index={item.path}>
        {{
          default: () => renderMenuLabel(item),
        }}
      </ElMenuItem>
    )
  })
}

export default defineComponent({
  name: 'AdminLayoutMenu',
  props: {
    items: {
      type: Array as PropType<AdminLayoutMenuItem[]>,
      default: () => [],
    },
    mode: {
      type: String as PropType<'vertical' | 'horizontal'>,
      default: 'vertical',
    },
    collapse: {
      type: Boolean,
      default: false,
    },
    activeMenu: {
      type: String,
      default: '',
    },
    onMenuSelect: {
      type: Function as PropType<(index: string) => void>,
      default: undefined,
    },
  },
  setup(props) {
    const menuClass = computed(() => ['admin-layout-menu', `admin-layout-menu--${props.mode}`, props.collapse ? 'is-collapse' : ''])

    return () => (
      <ElMenu
        class={menuClass.value}
        defaultActive={props.activeMenu}
        mode={props.mode}
        collapse={props.mode === 'vertical' ? props.collapse : false}
        ellipsis={props.mode === 'horizontal'}
        onSelect={props.onMenuSelect}
      >
        {renderMenuNodes(props.items)}
      </ElMenu>
    )
  },
})
