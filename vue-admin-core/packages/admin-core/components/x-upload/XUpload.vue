<script setup lang="ts">
import { PropType, ref, useSlots, useAttrs, watch } from 'vue'
import { ElImage, ElImageViewer } from 'element-plus'
import { useDropZone, useFileDialog, UseFileDialogOptions } from '@vueuse/core'
import { getSlot } from '../../utils/helper'

const props = defineProps({
  accept: {
    type: String as PropType<UseFileDialogOptions['accept']>,
    default: '',
  },
  multiple: {
    type: Boolean as PropType<UseFileDialogOptions['multiple']>,
    default: false,
  },
  imgSrc: {
    type: String,
    default: '',
  },
  fontSize: {
    type: Number,
    default: 32,
  },
  imgBase64: {
    type: String,
    default: '',
  },
  getImgUrl: {
    type: Function as PropType<(path: string) => string>,
    default: undefined,
  },
})

const emit = defineEmits<{
  change: [files: File[] | File]
  delete: [file: File]
}>()

const slots = useSlots()
const attrs = useAttrs()

// const appStore = useAppStore()
const dropZoneRef = ref<HTMLDivElement>()
const tempFileUrl = ref<string[]>([])
const uploadFiles: File[] = []

function onDrop(files: File[] | null) {
  if (!props.multiple && files !== null && files.length >= 1) {
    emit('change', files[0])
    reset()
    return
  }
  const temp: File[] = []
  files?.forEach((file) => {
    const find = uploadFiles.findIndex((x) => x.size === file.size && x.name === file.name && x.type === file.type)
    if (find === -1) {
      temp.push(file)
    }
  })
  if (temp.length > 0) {
    uploadFiles.push(...temp)
    emit('change', uploadFiles)
    reset()
  }
}

useDropZone(dropZoneRef, onDrop)
watch(
  () => props.imgSrc,
  (newValue) => {
    if (newValue) {
      tempFileUrl.value = [props.getImgUrl?.(newValue) || '']
    }
  },
)
watch(
  () => props.imgBase64,
  (newValue) => {
    if (newValue) {
      tempFileUrl.value = [props.getImgUrl?.(newValue) || '']
    }
  },
)

const { open, reset, onChange } = useFileDialog({ multiple: props.multiple, accept: props.accept })

onChange((fileList) => {
  if (!fileList || fileList?.length === 0) return
  const files: File[] = []
  for (let i = 0; i < fileList.length; i++) {
    files.push(fileList[i])
    tempFileUrl.value.push(URL.createObjectURL(fileList[i]))
  }
  onDrop(files)
})

function onOpen() {
  if (!props.multiple && tempFileUrl.value.length > 0) {
    return
  }
  open()
}

defineExpose({
  clearFiles: () => {
    console.log(111)
    uploadFiles.splice(0, uploadFiles.length)
    tempFileUrl.value = []
    reset()
  },
})

function handleDelete(e: MouseEvent) {
  e.stopPropagation()
  const deletedFile = uploadFiles[0]
  tempFileUrl.value.splice(0, 1)
  if (deletedFile) {
    uploadFiles.splice(0, 1)
    emit('delete', deletedFile)
  }
  reset()
}

// 文件上传********************************
</script>

<template>
  <div ref="dropZoneRef" class="x-upload h-full w-full cursor-pointer" v-bind="attrs" @click="onOpen">
    <template v-if="slots.default">
      <slot :files="uploadFiles" />
    </template>
    <template v-else>
      <div v-if="tempFileUrl.length > 0" class="relative h-full w-full flex items-center justify-center">
        <ElImage :src="tempFileUrl[0]" class="w-full h-full" fit="contain" />
        <i
          class="i-ep:close absolute right-0 top-0 text-18 color-red font-600"
          :style="`font-size:${props.fontSize}px;`"
          @click="handleDelete"
        />
      </div>
      <div v-else class="el-link h-full w-full flex items-center justify-between bg-#f1f1f1 color-primary">
        <slot name="placeholder">
          <i class="i-ep:upload" :style="`font-size:${props.fontSize}px;`" />
        </slot>
      </div>
    </template>
  </div>
</template>
