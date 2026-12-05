import JSEncrypt from 'jsencrypt'
import * as CryptoJS from 'crypto-js'

const aesKey = 'aes.ycwlsoft.com'
// 注意：本包不应直接依赖业务工程的 useAppStore。若需要 store 配置，请在业务侧注入。
// RAS加密
export const encrypt = (txt: string, publicKey: string): string => {
  const encryptor = new JSEncrypt()
  encryptor.setPublicKey(decryptAES(publicKey, aesKey)) // 设置公钥
  return encryptor.encrypt(txt) || '' // 对数据进行加密
}
// RAS解密
export const decrypt = (txt: string, publicKey: string): string => {
  const encryptor = new JSEncrypt()
  encryptor.setPublicKey(decryptAES(publicKey, aesKey))
  return encryptor.decrypt(txt) || ''
}

// AES加密
export const encryptAES = (str: string, iv: string) => {
  const encrypted = CryptoJS.AES.encrypt(str, CryptoJS.enc.Utf8.parse(aesKey), {
    iv: CryptoJS.enc.Utf8.parse(iv),
    mode: CryptoJS.mode.ECB, // 根据Java端的设置选择正确的模式，ECB或CBC
    padding: CryptoJS.pad.Pkcs7, // 根据Java端的填充方式选择，PKCS7或NoPadding
  })
  return encrypted.ciphertext.toString(CryptoJS.enc.Base64)
}
// AES解密
export const decryptAES = (str: string, iv: string) => {
  const decryptedBytes = CryptoJS.AES.decrypt(str, CryptoJS.enc.Utf8.parse(aesKey), {
    iv: CryptoJS.enc.Utf8.parse(iv),
    mode: CryptoJS.mode.ECB, // 根据Java端的设置选择正确的模式，ECB或CBC
    padding: CryptoJS.pad.Pkcs7, // 根据Java端的填充方式选择，PKCS7或NoPadding
  })
  return decryptedBytes.toString(CryptoJS.enc.Utf8)
}
