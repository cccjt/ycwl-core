// 配置参数
const DEFAULT_CONFIG = {
  TARGET_SIZE: 1024 * 1024, // 目标体积：1MB（字节）
  INIT_QUALITY: 1, // 初始压缩质量（0 ~ 1）
  MIN_QUALITY: 0.9, // 最低压缩质量（避免画质过差）
  SCALE_STEP: 0.9, // 每次缩放像素的比例（每次缩小 10%）
  MAX_SCALE_TIMES: 10, // 最大缩放次数（避免无限循环）
}
/**
 * 浏览器端图片压缩核心方法（等比例缩放，目标体积 1MB）
 * @param {File} file 上传的图片文件
 * @param tragetSize
 * @returns {Promise<File>} 压缩后的 Blob 对象
 */
export function compressImageToTargetSize(file: File, tragetSize: number = DEFAULT_CONFIG.TARGET_SIZE): Promise<File> {
  return new Promise((resolve, reject) => {
    // 1. 创建 Image 对象加载图片
    const img = new Image()
    img.crossOrigin = 'anonymous' // 解决跨域图片问题
    img.onload = function () {
      const originalWidth = img.width
      const originalHeight = img.height
      let currentQuality = DEFAULT_CONFIG.INIT_QUALITY
      let scaleTimes = 0 // 已缩放次数

      // 2. 循环调整：缩放像素 + 调整质量
      const loopCompress = () => {
        // 2.1 计算等比例缩放后的宽高（保持宽高比）
        const scale = Math.pow(0.9, scaleTimes)
        const newWidth = Math.floor(originalWidth * scale)
        const newHeight = Math.floor(originalHeight * scale)

        // 2.2 创建 canvas 并绘制缩放后的图片
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        canvas.width = newWidth
        canvas.height = newHeight
        ctx?.clearRect(0, 0, newWidth, newHeight)
        // 核心：绘制图片（等比例，无变形）
        ctx?.drawImage(img, 0, 0, newWidth, newHeight)

        // 2.3 转换 canvas 为 Blob（调整质量）
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('canvas 转换 Blob 失败'))
              return
            }

            // 2.4 判断是否达到目标体积（终止条件）
            const isMeetTarget =
              blob.size <= tragetSize || currentQuality <= DEFAULT_CONFIG.MIN_QUALITY || scaleTimes >= DEFAULT_CONFIG.MAX_SCALE_TIMES

            if (isMeetTarget) {
              // 核心：将 Blob 转换为 File 对象
              const compressedFileName = `compressed_${Date.now()}.${file.name.split('.').pop()}`
              const resultFile = new File(
                [blob], // 第一个参数必须是数组（包裹 Blob）
                compressedFileName, // 自定义文件名（保留原图后缀）
                { type: blob.type }, // 保持文件 MIME 类型一致
              )

              // 返回压缩后的 File 对象
              resolve(resultFile)
              return
            }

            // 2.5 体积偏大，调整参数（先缩像素，再降质量）
            if (scaleTimes < DEFAULT_CONFIG.MAX_SCALE_TIMES) {
              scaleTimes++ // 优先缩小像素（对体积影响更大）
            } else {
              currentQuality -= 0.05 // 像素已缩至最小，降低压缩质量
            }
            // 2.6 继续循环压缩
            loopCompress()
          },
          'image/jpeg', // 输出格式（优先 jpg，压缩率高）
          currentQuality,
        )
      }
      loopCompress()
    }

    // 3. 加载图片（从 File 对象创建 URL）
    img.src = URL.createObjectURL(file)
    img.onerror = () => reject(new Error('图片加载失败'))
  })
}
