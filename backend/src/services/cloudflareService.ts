import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';
import path from 'path';

interface CloudflareConfig {
  accountId?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  bucket?: string;
  endpoint?: string;
  publicBaseUrl?: string;
  region: string;
}

const extensionByMime: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'image/svg+xml': '.svg',
};

const loadConfig = (): CloudflareConfig => {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const endpoint =
    process.env.CLOUDFLARE_R2_ENDPOINT ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : undefined);

  return {
    accountId,
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
    bucket: process.env.CLOUDFLARE_R2_BUCKET,
    endpoint,
    publicBaseUrl: process.env.CLOUDFLARE_R2_PUBLIC_BASE_URL,
    region: process.env.CLOUDFLARE_R2_REGION || 'auto',
  };
};

const hasRequiredConfig = (config: CloudflareConfig) =>
  Boolean(config.bucket && config.accessKeyId && config.secretAccessKey && config.endpoint);

let clientInstance: S3Client | null = null;
let cachedClientKey: string | null = null;

const getClient = () => {
  const config = loadConfig();

  if (!hasRequiredConfig(config)) {
    throw new Error('Cloudflare R2 storage is not configured. Please set CLOUDFLARE_R2_* variables.');
  }

  const cacheKey = JSON.stringify({
    endpoint: config.endpoint,
    region: config.region,
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
  });

  if (!clientInstance || cachedClientKey !== cacheKey) {
    clientInstance = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      forcePathStyle: true,
      credentials: {
        accessKeyId: config.accessKeyId as string,
        secretAccessKey: config.secretAccessKey as string,
      },
    });
    cachedClientKey = cacheKey;
  }

  return { client: clientInstance, config };
};

const randomId = () => {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return crypto.randomBytes(16).toString('hex');
};

const sanitizeExtension = (value?: string) => {
  if (!value) {
    return '';
  }
  const trimmed = value.slice(0, 10);
  const cleaned = trimmed.replace(/[^a-zA-Z0-9.]/g, '');
  if (!cleaned) {
    return '';
  }
  return cleaned.startsWith('.') ? cleaned : `.${cleaned}`;
};

const resolveExtension = (contentType: string, originalName?: string) => {
  const extFromName = sanitizeExtension(path.extname(originalName || '') || '');
  if (extFromName) {
    return extFromName;
  }

  const fallback = extensionByMime[contentType.toLowerCase()];
  return fallback || '';
};

const buildObjectKey = (
  productId: number,
  contentType: string,
  config: CloudflareConfig,
  originalName?: string
) => {
  const extension = resolveExtension(contentType, originalName) || '.bin';
  const id = randomId();
  const now = Date.now();

  const prefix = process.env.CLOUDFLARE_R2_FOLDER_PREFIX
    ? process.env.CLOUDFLARE_R2_FOLDER_PREFIX.replace(/\/+$/, '')
    : 'products';

  return `${prefix}/${productId}/${now}-${id}${extension}`;
};

const buildPublicUrl = (objectKey: string, config: CloudflareConfig) => {
  const bucketName = config.bucket as string;

  if (config.publicBaseUrl) {
    const base = config.publicBaseUrl.replace(/\/+$/, '');
    return `${base}/${objectKey}`;
  }

  if (config.accountId) {
    return `https://${config.accountId}.r2.cloudflarestorage.com/${bucketName}/${objectKey}`;
  }

  return `https://${bucketName}.r2.cloudflarestorage.com/${objectKey}`;
};

export const CloudflareStorage = {
  isConfigured(): boolean {
    return hasRequiredConfig(loadConfig());
  },

  async uploadProductImage(
    productId: number,
    fileBuffer: Buffer,
    contentType: string,
    originalName?: string
  ) {
    const { client, config } = getClient();
    const objectKey = buildObjectKey(productId, contentType, config, originalName);

    await client.send(
      new PutObjectCommand({
        Bucket: config.bucket as string,
        Key: objectKey,
        Body: fileBuffer,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    );

    const url = buildPublicUrl(objectKey, config);
    return { objectKey, url };
  },

  async deleteObject(objectKey?: string) {
    if (!objectKey || !this.isConfigured()) {
      return;
    }

    const { client, config } = getClient();
    await client.send(
      new DeleteObjectCommand({
        Bucket: config.bucket as string,
        Key: objectKey,
      })
    );
  },

  async createDirectUploadUrl(productId: number, contentType: string, expiresInSeconds = 900) {
    const { client, config } = getClient();
    const objectKey = buildObjectKey(productId, contentType, config);

    const command = new PutObjectCommand({
      Bucket: config.bucket as string,
      Key: objectKey,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    });

    const signedUrl = await getSignedUrl(client, command, { expiresIn: expiresInSeconds });
    const publicUrl = buildPublicUrl(objectKey, config);

    return {
      uploadUrl: signedUrl,
      objectKey,
      publicUrl,
    };
  },

  deriveObjectKeyFromUrl(url?: string) {
    if (!url) {
      return undefined;
    }

    const config = loadConfig();

    if (config.publicBaseUrl && url.startsWith(config.publicBaseUrl)) {
      const base = config.publicBaseUrl.replace(/\/+$/, '');
      return url.substring(base.length + 1);
    }

    if (config.accountId && config.bucket) {
      const prefix = `https://${config.accountId}.r2.cloudflarestorage.com/${config.bucket}/`;
      if (url.startsWith(prefix)) {
        return url.substring(prefix.length);
      }
    }

    if (config.bucket && url.startsWith(`https://${config.bucket}.r2.cloudflarestorage.com/`)) {
      const prefix = `https://${config.bucket}.r2.cloudflarestorage.com/`;
      return url.substring(prefix.length);
    }

    return undefined;
  },
};
