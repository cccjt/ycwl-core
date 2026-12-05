<script lang="tsx">
import { defineComponent, ref, computed, onMounted, watch, unref, type PropType } from 'vue'
import { useFileDialog } from '@vueuse/core'
import XModal from '../x-modal/XModal.vue'
import XIcon from '../x-icon/XIcon.vue'
import XButton from '../x-button/XButton.vue'
import { ElImage, ElImageViewer, ElPagination } from 'element-plus'
import { message, DownloadUtils, propTypes } from '../../utils'
import { FileType } from './index.d'
import { assertPageResult, type PageQuery, type PageResult } from '../../utils/framework'
import XEUtils from 'xe-utils'
// import { skufileDeleteApi, skufilePageApi, FileType, skufileUploadApi } from '@/api/product/sku_api'
// import { processImageAddApi, processImageDeleteApi, processImageListApi } from '@/api/project_task_api'

export default defineComponent({
  name: 'ImageView',
  props: {
    modelValue: propTypes.bool.def(false),
    title: propTypes.string.def('云端图片'),
    getImgPageApi: { type: Function as PropType<(query: PageQuery) => Promise<PageResult<FileType> | null>>, required: true },
    uploadImgApi: propTypes.func as unknown as () => (data, p: (ev) => void) => Promise<FileType>,
    deleteImgApi: propTypes.func as unknown as () => (ossPath) => Promise<any>,
  },
  emits: ['update:modelValue', 'select'],
  setup(props, { slots, expose, emit }) {
    // 文件选择状态属于当前实例，避免多个图片选择器互相触发上传。
    const { files, open, reset } = useFileDialog({ accept: 'image/*' })
    const modalOption = computed(() => {
      return {
        title: props.title,
        width: '986px',
      }
    })
    // 添加文件 =====================================
    const imageList = ref<FileType[]>([])
    // 分页相关
    const pagination = ref({
      currentPage: 1,
      pageSize: 21,
      total: 0,
    })
    const loading = ref(false)
    const fetchImageList = async () => {
      if (!XEUtils.isFunction(props.getImgPageApi)) {
        imageList.value = []
        return
      }
      loading.value = true
      try {
        // 与 XTable 共用后端 PageResult 契约，不再读取 records。
        const res = assertPageResult<FileType>(
          await props.getImgPageApi({ page: pagination.value.currentPage, size: pagination.value.pageSize }),
        )
        imageList.value = res.list
        pagination.value.total = res.total
      } finally {
        loading.value = false
      }
    }

    const handlePageChange = (page: number) => {
      pagination.value.currentPage = page
      fetchImageList()
    }

    const handleSizeChange = (size: number) => {
      pagination.value.currentPage = 1
      pagination.value.pageSize = size
      fetchImageList()
    }

    onMounted(async () => {
      fetchImageList()
    })
    watch(files, () => {
      const fileList = unref(files)
      if (fileList instanceof FileList && fileList.length > 0) {
        for (let i = 0; i < fileList.length; i++) {
          pushFileInUploadFiles(fileList[i])
        }
      }
      reset()
    })
    const pushFileInUploadFiles = async (file: File) => {
      if (props.uploadImgApi && XEUtils.isFunction(props.uploadImgApi)) {
        props
          .uploadImgApi(
            {
              file: file,
              type: 'image',
            },
            (ev) => {
              // imageList.value[idx].progress = parseInt(((ev.progress ? ev.progress : 0) * 100).toString())
            },
          )
          .then((res) => {
            imageList.value.push(res)
          })
      }
    }

    // watch(
    //   () => props.itemId,
    //   async () => {
    //     imageList.value = []
    //     if (props.itemId) {
    //       // imageList.value = await processImageListApi(props.itemId)
    //     }
    //   },
    // )

    // emit事件 ============================================
    const showView = ref(false)
    const showViewImg = ref('')
    const btnEvent = {
      close: () => {
        emit('update:modelValue', false)
      },
      del: (index) => {
        message.confirm('是否删除?', '警告', { type: 'warning' }).then(async () => {
          const item = imageList.value[index]
          if (item.ossPath) {
            if (props.deleteImgApi && XEUtils.isFunction(props.deleteImgApi)) await props.deleteImgApi(item.ossPath)
          }
          imageList.value.splice(index, 1)
        })
      },
      zoom: (index) => {
        showView.value = true
        const item = imageList.value[index]
        showViewImg.value = item.imageUrl || ''
      },
      select: (index) => {
        const item = imageList.value[index]
        emit('select', item)
        btnEvent.close()
      },
    }

    const progressComponent = (item) => {
      if (!item.progress || item.progress === 0 || item.progress === 100) return ''
      return (
        <el-progress
          className="x-image-progress"
          text-inside={true}
          stroke-width={4}
          percentage={item.progress}
          status="success"
        ></el-progress>
      )
    }

    const imageViewer = (index) => {
      return (
        <div class="x-image-viewer-delete">
          <XIcon class="x-image-viewer-delete-icon" size="22" name="ep:delete" onClick={() => btnEvent.del(index)}></XIcon>
          <span class="x-image-viewer-count">{imageList.value.length} 张</span>
        </div>
      )
    }

    const ImageComponent = () => {
      return (
        <>
          <div class="x-image-list-container">
            {imageList.value.map((item, index) => {
              return (
                <div class="x-image-item">
                  <div class="x-image-item-actions">
                    <XIcon
                      class="x-image-item-action-icon x-image-item-zoom-icon"
                      name="ep:zoom-in"
                      size={22}
                      onClick={() => btnEvent.zoom(index)}
                    ></XIcon>
                    {XEUtils.isFunction(props.deleteImgApi) ? (
                      <XIcon
                        class="x-image-item-action-icon x-image-item-delete-icon"
                        name="ep:delete"
                        size={22}
                        onClick={() => btnEvent.del(index)}
                      ></XIcon>
                    ) : null}
                  </div>

                  <div class="x-image-item-content" onClick={() => btnEvent.select(index)}>
                    <ElImage
                      class="w-full h-full"
                      // preview-src-list={imageList.value.map((x) => x.imageUrl)}
                      z-index={1100}
                      initial-index={index}
                      fit="contain"
                      src={item.thumbUrl ? item.thumbUrl : item.imageUrl}
                    ></ElImage>
                  </div>
                  {progressComponent(item)}
                </div>
              )
            })}
            {imageList.value.length === 0 && XEUtils.isFunction(props.uploadImgApi) ? (
              <div class="x-add-image-button" onClick={() => open()}>
                <div class="x-add-image-content">
                  <XIcon class="x-add-image-icon" name="ic:outline-plus" size="50"></XIcon>
                </div>
              </div>
            ) : null}
          </div>
        </>
      )
    }
    return () => (
      <>
        <XModal modelValue={props.modelValue} {...unref(modalOption)} title={props.title} show-zoom onClose={btnEvent.close}>
          {{
            default: () => ImageComponent(),
            footer: () => {
              return (
                <>
                  <div class="flex items-center">
                    <div class="flex-1 flex items-center">
                      <ElPagination
                        v-model:current-page={pagination.value.currentPage}
                        v-model:page-size={pagination.value.pageSize}
                        page-sizes={[10, 20, 50, 100]}
                        total={pagination.value.total}
                        layout="total, prev, pager, next"
                        onCurrent-change={handlePageChange}
                        onSize-change={handleSizeChange}
                        size="small"
                      />
                    </div>
                    {XEUtils.isFunction(props.uploadImgApi) ? <XButton title="上传" type="primary" onClick={() => open()}></XButton> : null}
                    <XButton title="关闭" onClick={btnEvent.close}></XButton>
                  </div>
                </>
              )
            },
          }}
        </XModal>
        {showView.value ? <ElImageViewer url-list={[showViewImg.value]} onClose={() => (showView.value = false)} /> : null}
      </>
    )
  },
})
</script>

<style lang="scss">
.x-image-list-container {
  display: flex;
  flex-wrap: wrap;

  // 单个图片容器
  .x-image-item {
    position: relative;
    padding: 4px;

    // 操作图标容器
    .x-image-item-actions {
      position: absolute;
      top: 0;
      right: 0;
      z-index: 99;
      display: none;

      // 操作图标
      .x-image-item-action-icon {
        background: #f1f1f1;
        border-radius: 50%;
        padding: 4px;

        &:hover {
          transform: scale(1.2);
        }

        &.x-image-item-zoom-icon {
          color: blue;
        }

        &.x-image-item-delete-icon {
          color: red;
          margin-left: 6px;
        }
      }
    }

    // 鼠标悬停时显示操作图标
    &:hover {
      .x-image-item-actions {
        display: flex;
      }
    }

    // 图片内容容器
    .x-image-item-content {
      width: 130px;
      height: 130px;
      border: 1px solid #e5e7eb;
      cursor: pointer;
      :deep(.el-image) {
        width: 100%;
        height: 100%;
      }
    }

    // 上传进度条
    .x-image-progress {
      margin-top: -38px;
      padding: 16px;
    }
  }

  // 添加图片按钮
  .x-add-image-button {
    padding: 10px;
    .x-add-image-content {
      height: 120px;
      width: 120px;
      border: 1px solid #e5e7eb;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    // 添加图标
    .x-add-image-icon {
      color: #f1f1f1;
    }

    // 图片查看器相关样式
    .image-viewer {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;

      .x-image-viewer-actions {
        width: 330px;

        .x-image-viewer-actions-inner {
          justify-content: unset;
        }

        .x-image-viewer-action-icon {
          margin-right: 20px;
        }
      }

      .x-image-viewer-delete {
        position: absolute;
        bottom: 38px;
        left: 50%;
        color: #fff;
        z-index: 999;
        margin-left: 73px;
        display: flex;
        align-items: center;
        user-select: none;

        .x-image-viewer-delete-icon {
          &:hover {
            color: var(--el-color-danger);
          }
        }

        .x-image-viewer-count {
          margin-left: 16px;
          font-size: 14px;
          padding-top: 6px;
        }
      }
    }
  }
}
</style>
