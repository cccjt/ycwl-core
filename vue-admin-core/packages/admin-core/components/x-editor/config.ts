import { IEditorConfig, IToolbarConfig } from '@wangeditor/editor'
import { ElMessage } from 'element-plus'

type InsertFnType = (url: string, alt: string, href: string) => void

export const defaultEditorConfig: IEditorConfig = {
  placeholder: '请输入内容...',
  readOnly: false,
  customAlert: (s: string, t: string) => {
    switch (t) {
      case 'success':
        ElMessage.success(s)
        break
      case 'info':
        ElMessage.info(s)
        break
      case 'warning':
        ElMessage.warning(s)
        break
      case 'error':
        ElMessage.error(s)
        break
      default:
        ElMessage.info(s)
        break
    }
  },
  autoFocus: false,
  scroll: false,
  MENU_CONF: {
    ['lineHeight']: {
      lineHeightList: [
        '18px',
        '19px',
        '20px',
        '21px',
        '22px',
        '23px',
        '24px',
        '25px',
        '26px',
        '27px',
        '28px',
        '29px',
        '30px',
        '31px',
        '32px',
        '33px',
        '34px',
        '35px',
        '36px',
        '37px',
        '38px',
        '39px',
        '40px',
        '41px',
        '42px',
        '43px',
        '44px',
        '45px',
        '46px',
        '47px',
        '48px',
        '49px',
        '50px',
        '51px',
        '52px',
        '53px',
        '54px',
        '55px',
        '56px',
        '57px',
        '58px',
        '59px',
        '60px',
      ],
    },
    ['fontSize']: {
      fontSizeList: [
        // 元素支持两种形式
        //   1. 字符串；
        //   2. { name: 'xxx', value: 'xxx' }
        '12px',
        '13px',
        '14px',
        '15px',
        '16px',
        '17px',
        '18px',
        '19px',
        '20px',
        '21px',
        '22px',
        '23px',
        '24px',
        '25px',
        '26px',
        '27px',
        '28px',
        '29px',
        '30px',
        '31px',
        '32px',
      ],
    },
    ['fontFamily']: {
      fontFamilyList: [
        // 元素支持两种形式
        //   1. 字符串；
        //   2. { name: 'xxx', value: 'xxx' }
        '黑体',
        '楷体',
        { name: '仿宋', value: '仿宋' },
        'Arial',
        'Tahoma',
        'Verdana',
      ],
    },

    ['emotion']: {
      emotions: '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉'.split(' '), // 数组
    },
    ['codeSelectLang']: {
      codeLangs: [{ text: 'markdown', value: 'markdown' }],
    },
    ['uploadImage']: {
      // 自定义上传 - 需要业务项目自行配置
      // async customUpload(file: File, insertFn: InsertFnType) {
      //   const url = await uploadImageApi(file, tid)
      //   insertFn(url, '', url)
      // },
      // server: import.meta.env.VITE_UPLOAD_URL,
      // // 单个文件的最大体积限制，默认为 2M
      // maxFileSize: 5 * 1024 * 1024,
      // // 最多可上传几个文件，默认为 100
      // maxNumberOfFiles: 10,
      // // 选择文件时的类型限制，默认为 ['image/*'] 。如不想限制，则设置为 []
      // allowedFileTypes: ['image/*'],
      //
      // // 自定义上传参数，例如传递验证的 token 等。参数会被添加到 formData 中，一起上传到服务端。
      // meta: { updateSupport: 0 },
      // // 将 meta 拼接到 url 参数中，默认 false
      // metaWithUrl: true,
      //
      // // 自定义增加 http  header
      // headers: {
      //   Accept: '*',
      //   // Authorization: 'Bearer ' + getAccessToken(),
      // },
      //
      // // 跨域是否传递 cookie ，默认为 false
      // withCredentials: true,
      //
      // // 超时时间，默认为 10 秒
      // timeout: 5 * 1000, // 5 秒
      //
      // // form-data fieldName，后端接口参数名称，默认值wangeditor-uploaded-image
      // fieldName: 'file',
      //
      // // 上传之前触发
      // onBeforeUpload(file: File) {
      //   return file
      // },
      // // 上传进度的回调函数
      // onProgress(progress: number) {
      //   // progress 是 0-100 的数字
      //   console.log('progress', progress)
      // },
      // onSuccess(file: File, res: unknown) {
      //   console.log('onSuccess', file, res)
      // },
      // onFailed(file: File, res: unknown) {
      //   alert((res as { message?: string }).message)
      //   console.log('onFailed', file, res)
      // },
      // onError(file: File, err: unknown, res: unknown) {
      //   alert((err as { message?: string }).message)
      //   console.error('onError', file, err, res)
      // },
      // // 自定义插入图片
      // customInsert(res: unknown, insertFn: InsertFnType) {
      //   insertFn((res as { data: string }).data, 'image', (res as { data: string }).data)
      // },
    },
  },
}

export const defaultToolBarConfig = {
  excludeKeys: ['fontFamily', 'insertLink', 'insertImage', 'insertVideo', 'group-video', 'lineHeight'],

  insertKeys: {},
}
