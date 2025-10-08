"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CloudflareStorage = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const crypto_1 = __importDefault(require("crypto"));
const path_1 = __importDefault(require("path"));
const extensionByMime = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'image/avif': '.avif',
    'image/svg+xml': '.svg',
};
const loadConfig = () => {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const endpoint = process.env.CLOUDFLARE_R2_ENDPOINT ||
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
const hasRequiredConfig = (config) => Boolean(config.bucket && config.accessKeyId && config.secretAccessKey && config.endpoint);
let clientInstance = null;
let cachedClientKey = null;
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
        clientInstance = new client_s3_1.S3Client({
            region: config.region,
            endpoint: config.endpoint,
            forcePathStyle: true,
            credentials: {
                accessKeyId: config.accessKeyId,
                secretAccessKey: config.secretAccessKey,
            },
        });
        cachedClientKey = cacheKey;
    }
    return { client: clientInstance, config };
};
const randomId = () => {
    if (typeof crypto_1.default.randomUUID === 'function') {
        return crypto_1.default.randomUUID();
    }
    return crypto_1.default.randomBytes(16).toString('hex');
};
const sanitizeExtension = (value) => {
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
const resolveExtension = (contentType, originalName) => {
    const extFromName = sanitizeExtension(path_1.default.extname(originalName || '') || '');
    if (extFromName) {
        return extFromName;
    }
    const fallback = extensionByMime[contentType.toLowerCase()];
    return fallback || '';
};
const buildObjectKey = (productId, contentType, config, originalName) => {
    const extension = resolveExtension(contentType, originalName) || '.bin';
    const id = randomId();
    const now = Date.now();
    const prefix = process.env.CLOUDFLARE_R2_FOLDER_PREFIX
        ? process.env.CLOUDFLARE_R2_FOLDER_PREFIX.replace(/\/+$/, '')
        : 'products';
    return `${prefix}/${productId}/${now}-${id}${extension}`;
};
const buildPublicUrl = (objectKey, config) => {
    const bucketName = config.bucket;
    if (config.publicBaseUrl) {
        const base = config.publicBaseUrl.replace(/\/+$/, '');
        return `${base}/${objectKey}`;
    }
    if (config.accountId) {
        return `https://${config.accountId}.r2.cloudflarestorage.com/${bucketName}/${objectKey}`;
    }
    return `https://${bucketName}.r2.cloudflarestorage.com/${objectKey}`;
};
exports.CloudflareStorage = {
    isConfigured() {
        return hasRequiredConfig(loadConfig());
    },
    async uploadProductImage(productId, fileBuffer, contentType, originalName) {
        const { client, config } = getClient();
        const objectKey = buildObjectKey(productId, contentType, config, originalName);
        await client.send(new client_s3_1.PutObjectCommand({
            Bucket: config.bucket,
            Key: objectKey,
            Body: fileBuffer,
            ContentType: contentType,
            CacheControl: 'public, max-age=31536000, immutable',
        }));
        const url = buildPublicUrl(objectKey, config);
        return { objectKey, url };
    },
    async deleteObject(objectKey) {
        if (!objectKey || !this.isConfigured()) {
            return;
        }
        const { client, config } = getClient();
        await client.send(new client_s3_1.DeleteObjectCommand({
            Bucket: config.bucket,
            Key: objectKey,
        }));
    },
    async createDirectUploadUrl(productId, contentType, expiresInSeconds = 900) {
        const { client, config } = getClient();
        const objectKey = buildObjectKey(productId, contentType, config);
        const command = new client_s3_1.PutObjectCommand({
            Bucket: config.bucket,
            Key: objectKey,
            ContentType: contentType,
            CacheControl: 'public, max-age=31536000, immutable',
        });
        const signedUrl = await (0, s3_request_presigner_1.getSignedUrl)(client, command, { expiresIn: expiresInSeconds });
        const publicUrl = buildPublicUrl(objectKey, config);
        return {
            uploadUrl: signedUrl,
            objectKey,
            publicUrl,
        };
    },
    deriveObjectKeyFromUrl(url) {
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
//# sourceMappingURL=cloudflareService.js.map