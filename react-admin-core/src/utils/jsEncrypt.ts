import JSEncrypt from 'jsencrypt'
import * as CryptoJS from 'crypto-js'

const aesKey = 'aes.ycwlsoft.com'

/** RSA 加密；公钥先用内置 AES 密钥解开，再设置给 JSEncrypt。 */
export const encrypt = (txt: string, publicKey: string): string => {
  const encryptor = new JSEncrypt()
  encryptor.setPublicKey(decryptAES(publicKey, aesKey))
  return encryptor.encrypt(txt) || ''
}

/** RSA 解密。 */
export const decrypt = (txt: string, publicKey: string): string => {
  const encryptor = new JSEncrypt()
  encryptor.setPublicKey(decryptAES(publicKey, aesKey))
  return encryptor.decrypt(txt) || ''
}

/** AES 加密（ECB + Pkcs7，与 Java 端一致）。 */
export const encryptAES = (str: string, iv: string) => {
  const encrypted = CryptoJS.AES.encrypt(str, CryptoJS.enc.Utf8.parse(aesKey), {
    iv: CryptoJS.enc.Utf8.parse(iv),
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  })
  return encrypted.ciphertext.toString(CryptoJS.enc.Base64)
}

/** AES 解密。 */
export const decryptAES = (str: string, iv: string) => {
  const decryptedBytes = CryptoJS.AES.decrypt(str, CryptoJS.enc.Utf8.parse(aesKey), {
    iv: CryptoJS.enc.Utf8.parse(iv),
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  })
  return decryptedBytes.toString(CryptoJS.enc.Utf8)
}
