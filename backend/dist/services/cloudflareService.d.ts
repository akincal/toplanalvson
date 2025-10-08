export declare const CloudflareStorage: {
    isConfigured(): boolean;
    uploadProductImage(productId: number, fileBuffer: Buffer, contentType: string, originalName?: string): Promise<{
        objectKey: string;
        url: string;
    }>;
    deleteObject(objectKey?: string): Promise<void>;
    createDirectUploadUrl(productId: number, contentType: string, expiresInSeconds?: number): Promise<{
        uploadUrl: string;
        objectKey: string;
        publicUrl: string;
    }>;
    deriveObjectKeyFromUrl(url?: string): string | undefined;
};
//# sourceMappingURL=cloudflareService.d.ts.map