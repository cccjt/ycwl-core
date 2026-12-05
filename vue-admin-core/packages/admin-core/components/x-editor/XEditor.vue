<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <Toolbar v-if="!hiddenToolbar" :editor="editorRef" :default-config="toolBarConfig" :editor-id="editorId" class="bg-gray-500" />
    <!-- 编辑器 -->
    <Editor
      v-model="valueHtml"
      class="flex-1"
      :editor-id="editorId"
      :default-config="getEditorConfig"
      @on-change="handleChange"
      @on-created="onCreated"
      @on-destroyed="handleDestroyed"
      @on-focus="handleFocus"
      @on-blur="handleBlur"
    />

    <ai-edit-modal v-if="aiEditModalShow" v-model="aiEditModalShow" :content="valueHtml" @close="aiEditClose" />
  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef, computed, watch, unref, nextTick, onMounted, PropType } from 'vue'
import '@wangeditor/editor/dist/css/style.css' // 引入 css
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { DomEditor, IDomEditor, IEditorConfig, IToolbarConfig, Boot } from '@wangeditor/editor'
import { propTypes } from '../../utils/propTypes'
import { ElMessage } from 'element-plus'
import XEUtils from 'xe-utils'
import { defaultEditorConfig, defaultToolBarConfig } from './config'
import { isNumber } from '../../utils/regex'
import { myAiBtnToolConf } from './myAiBtnTool'
import AiEditModal from './XAiEditModal.vue'

interface toolbarConfigType extends IToolbarConfig {
  hidden?: boolean
}

const aiEditModalShow = ref(false)

// 编辑器实例，必须用 shallowRef
const editorRef = shallowRef<IDomEditor>()
// 内容 HTML
const valueHtml = ref('')
// props
const props = defineProps({
  editorId: propTypes.string.def('wangeEditor-1'),
  editorConfig: {
    type: Object as PropType<Partial<IEditorConfig>>,
    default: () => {
      return {
        onchangeTimeout: 1000,
        placeholder: '请输入内容...',
      }
    },
  },
  toolbarConfig: {
    type: Object as PropType<Partial<toolbarConfigType>>,
    default: () => {
      return {
        excludeKeys: [],
      }
    },
  },
  modelValue: propTypes.string.def(''),
  aiPrompt: propTypes.string.def(''),
})
const getEditorConfig = computed(() => {
  return Object.assign(defaultEditorConfig, props.editorConfig || {})
})
const emit = defineEmits(['change', 'update:modelValue', 'aiBtnEvent'])
watch(
  () => props.modelValue,
  (val: string) => {
    if (val === unref(valueHtml)) return
    valueHtml.value = val
  },
  {
    immediate: true,
  },
)
// 监听
watch(
  () => valueHtml.value,
  (val: string) => {
    emit('update:modelValue', val)
  },
)
// 编辑器配置
const toolBarConfig = computed(() => {
  return Object.assign(defaultToolBarConfig, props.toolbarConfig || {})
})
// const editorStyle = computed(() => {
//   return {
//     height: isNumber(props.editorConfig.height) ? `${props.editorConfig.height}px` : props.editorConfig.height,
//   }
// })

// 回调函数
const handleChange = (editor: IDomEditor) => {
  // emit('change', editor)
}
const handleDestroyed = (editor: IDomEditor) => {
  // console.log('destroyed', editor)
  if (editor) {
    // 移除事件监听器
    editor.off('aiBtnEvent', handleAiBtnEvent)
    editor.destroy()
  }
}
const handleFocus = (editor: IDomEditor) => {
  // console.log('focus', editor)
}
const handleBlur = (editor: IDomEditor) => {
  // console.log('blur', editor)
}

// 处理AI按钮事件
const handleAiBtnEvent = (data: unknown) => {
  aiEditModalShow.value = true
}
const aiEditClose = (e: string | false) => {
  if (e) {
    valueHtml.value = e
  }
  aiEditModalShow.value = false
}

const getEditorRef = async (): Promise<IDomEditor> => {
  await nextTick()
  return unref(editorRef.value) as IDomEditor
}
const onCreated = (editor: IDomEditor) => {
  // editorRef.value = Object.seal(editor) // 一定要用 Object.seal() ，否则会报错
  editorRef.value = editor
  if (!editor.getAllMenuKeys()?.includes('myAiBtnTool')) {
    //判断如果已经插入进去，不在二次插入
    Boot.registerMenu(myAiBtnToolConf)
    defaultToolBarConfig.insertKeys = {
      index: -1, // 插入的位置，基于当前的 toolbarKeys
      keys: ['myAiBtnTool'],
    }
  }
  // 添加AI按钮事件监听器
  editor.on('aiBtnEvent', handleAiBtnEvent)
}
const hiddenToolbar = computed(() => props.toolbarConfig?.hidden === true)
onMounted(async () => {})
defineExpose({
  getEditorRef,
})
</script>

<style>
:root {
  --w-e-toolbar-bg-color: #f1f1f1;
  --w-e-textarea-bg-color: unset;
}
.w-e-scroll {
  min-height: 300px;
}
</style>
