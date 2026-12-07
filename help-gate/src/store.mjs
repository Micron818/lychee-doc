import OSS from 'ali-oss'

const DEFAULT_BUCKET = 'lycheetech-help'
const DEFAULT_REGION = 'oss-ap-southeast-1'
const DEFAULT_ENDPOINT = 'https://oss-ap-southeast-1-internal.aliyuncs.com'

/**
 * Reads the RAM role credentials on every call. Function Compute rotates them
 * in the process environment, so the client is not cached.
 */
export function ossStore() {
  return {
    async get(key) {
      const config = {
        region: process.env.OSS_REGION || DEFAULT_REGION,
        bucket: process.env.OSS_BUCKET || DEFAULT_BUCKET,
        endpoint: process.env.OSS_ENDPOINT || DEFAULT_ENDPOINT,
        accessKeyId: process.env.ALIBABA_CLOUD_ACCESS_KEY_ID,
        accessKeySecret: process.env.ALIBABA_CLOUD_ACCESS_KEY_SECRET,
        secure: true,
      }
      const stsToken = process.env.ALIBABA_CLOUD_SECURITY_TOKEN
      if (stsToken) config.stsToken = stsToken
      try {
        const result = await new OSS(config).get(key)
        if (Buffer.isBuffer(result.content)) return result.content
        if (result.content == null) return Buffer.alloc(0)
        return Buffer.from(result.content)
      } catch (error) {
        if (error && (error.code === 'NoSuchKey' || error.status === 404)) return null
        throw error
      }
    },
  }
}
