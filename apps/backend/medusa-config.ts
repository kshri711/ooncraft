import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

const databaseUrl = process.env.DATABASE_URL ?? ''

// Hosted Postgres (Neon, Supabase, ...) needs SSL. Local Postgres does not.
// Override with DATABASE_SSL=true|false if needed.
const isLocalDb = /@(localhost|127\.0\.0\.1)(:|\/)/.test(databaseUrl)
const useDbSsl =
  process.env.DATABASE_SSL !== undefined
    ? process.env.DATABASE_SSL === 'true'
    : !isLocalDb

// Cloud file storage (any S3-compatible service: Supabase Storage, Cloudflare R2, AWS S3).
// If S3_BUCKET is not set, Medusa falls back to the local file provider (backend/static).
const useS3 = Boolean(process.env.S3_BUCKET)

module.exports = defineConfig({
  admin: {
    maxUploadFileSize: 5 * 1024 * 1024, // 5 MB per file
    // Set DISABLE_ADMIN=true to skip building/serving the admin dashboard in this process
    disable: process.env.DISABLE_ADMIN === 'true',
  },
  projectConfig: {
    databaseUrl,
    ...(useDbSsl
      ? {
          databaseDriverOptions: {
            connection: { ssl: { rejectUnauthorized: false } },
          },
        }
      : {}),
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  modules: useS3
    ? [
        {
          resolve: '@medusajs/medusa/file',
          options: {
            providers: [
              {
                resolve: '@medusajs/medusa/file-s3',
                id: 's3',
                options: {
                  file_url: process.env.S3_FILE_URL,
                  access_key_id: process.env.S3_ACCESS_KEY_ID,
                  secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
                  region: process.env.S3_REGION,
                  bucket: process.env.S3_BUCKET,
                  endpoint: process.env.S3_ENDPOINT,
                  additional_client_config: { forcePathStyle: true },
                },
              },
            ],
          },
        },
      ]
    : [],
})
