// 配置参数
const DEFAULT_CONFIG = {
  TARGET_SIZE: 1024 * 1024, // 目标体积：1MB（字节）
  INIT_QUALITY: 1, // 初始压缩质量（0 ~ 1）
  MIN_QUALITY: 0.9, // 最低压缩质量（避免画质过差）
  SCALE_STEP: 0.9, // 每次缩放像素的比例
  MAX_SCALE_TIMES: 10, // 最大缩放次数
}

/**
 * 浏览器端图片压缩：等比例缩放 + 逐级降质量，直到接近目标体积。
 * 与 Vue 版算法逐行一致，避免两端压缩结果差异。
 */
export function compressImageToTargetSize(file: File, tragetSize: number = DEFAULT_CONFIG.TARGET_SIZE): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = function () {
      const originalWidth = img.width
      const originalHeight = img.height
      let currentQuality = DEFAULT_CONFIG.INIT_QUALITY
      let scaleTimes = 0

      const loopCompress = () => {
        const scale = Math.pow(DEFAULT_CONFIG.SCALE_STEP, scaleTimes)
        const newWidth = Math.floor(originalWidth * scale)
        const newHeight = Math.floor(originalHeight * scale)

        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        canvas.width = newWidth
        canvas.height = newHeight
        ctx?.clearRect(0, 0, newWidth, newHeight)
        ctx?.drawImage(img, 0, 0, newWidth, newHeight)

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('canvas 转换 Blob 失败'))
              return
            }

            const isMeetTarget =
              blob.size <= tragetSize || currentQuality <= DEFAULT_CONFIG.MIN_QUALITY || scaleTimes >= DEFAULT_CONFIG.MAX_SCALE_TIMES

            if (isMeetTarget) {
              const compressedFileName = `compressed_${Date.now()}.${file.name.split('.').pop()}`
              resolve(new File([blob], compressedFileName, { type: blob.type }))
              return
            }

            if (scaleTimes < DEFAULT_CONFIG.MAX_SCALE_TIMES) {
              scaleTimes++
            } else {
              currentQuality -= 0.05
            }
            loopCompress()
          },
          'image/jpeg',
          currentQuality,
        )
      }
      loopCompress()
    }

    img.src = URL.createObjectURL(file)
    img.onerror = () => reject(new Error('图片加载失败'))
  })
}
