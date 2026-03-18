import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  DeleteObjectCommandOutput,
  DeleteObjectsCommand,
  GetObjectCommand,
  ObjectCannedACL,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuid } from 'uuid';

export enum StorageEnum {
  MEMORY = 'memory',
  DISK = 'disk',
}

@Injectable()
export class S3Service {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;

  constructor(private readonly configService: ConfigService) {
    this.s3Client = new S3Client({
      region: this.configService.getOrThrow<string>('AWS_REGION'),
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.getOrThrow<string>('AWS_SECRET_ACCESS_KEY'),
      },
    });
    this.bucketName = this.configService.getOrThrow<string>('AWS_BUCKET_NAME');
  }

  private get appName(): string {
    return this.configService.get<string>('APPLICATION_NAME') || 'job_search';
  }

  private buildKey(path: string, originalname: string): string {
    return `${this.appName}/${path}/${uuid()}-${originalname}`;
  }

  // Single File Upload 

  async uploadFile({
    storageApproach = StorageEnum.MEMORY,
    bucket,
    ACL = 'private',
    path = 'general',
    file,
  }: {
    storageApproach?: StorageEnum;
    bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    file: Express.Multer.File;
  }): Promise<string> {
    const Bucket = bucket || this.bucketName;
    const Key = this.buildKey(path, file.originalname);

    const command = new PutObjectCommand({
      Bucket,
      ACL,
      Key,
      Body: storageApproach === StorageEnum.MEMORY ? file.buffer : file.path,
      ContentType: file.mimetype,
    });

    await this.s3Client.send(command);

    if (!command.input?.Key) {
      throw new InternalServerErrorException('Failed to upload file');
    }

    return command.input.Key;
  }

  // Large File Upload (Multipart) 

  async uploadLargeFile({
    storageApproach = StorageEnum.MEMORY,
    bucket,
    ACL = 'private',
    path = 'general',
    file,
  }: {
    storageApproach?: StorageEnum;
    bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    file: Express.Multer.File;
  }): Promise<string> {
    const Bucket = bucket || this.bucketName;
    const Key = this.buildKey(path, file.originalname);

    const upload = new Upload({
      client: this.s3Client,
      params: {
        Bucket,
        ACL,
        Key,
        Body: storageApproach === StorageEnum.MEMORY ? file.buffer : file.path,
        ContentType: file.mimetype,
      },
      partSize: 500 * 1024 * 1024,
    });

    upload.on('httpUploadProgress', (progress) => {
      console.log('Upload progress:', progress);
    });

    const { Key: resultKey } = await upload.done();

    if (!resultKey) {
      throw new InternalServerErrorException('Failed to upload large file');
    }

    return resultKey;
  }

  // Multiple Files Upload 

  async uploadFiles({
    storageApproach = StorageEnum.MEMORY,
    bucket,
    ACL = 'private',
    path = 'general',
    files,
  }: {
    storageApproach?: StorageEnum;
    bucket?: string;
    ACL?: ObjectCannedACL;
    path?: string;
    files: Express.Multer.File[];
  }): Promise<string[]> {
    return Promise.all(
      files.map((file) =>
        this.uploadFile({ storageApproach, bucket, ACL, path, file }),
      ),
    );
  }

  // Presigned URL (Upload) 

  async createPresignedUrl({
    bucket,
    path = 'general',
    contentType,
    originalname,
    expiresIn = 120,
  }: {
    bucket?: string;
    path?: string;
    contentType: string;
    originalname: string;
    expiresIn?: number;
  }): Promise<{ url: string; key: string }> {
    const Bucket = bucket || this.bucketName;
    const Key = `${this.appName}/${path}/${uuid()}-presignedURL-${originalname}`;

    const command = new PutObjectCommand({
      Bucket,
      Key,
      ContentType: contentType,
    });

    const url = await getSignedUrl(this.s3Client, command, { expiresIn });

    if (!url || !command.input?.Key) {
      throw new InternalServerErrorException('Failed to generate presigned URL');
    }

    return { url, key: command.input.Key };
  }

  // Presigned URL (Download) 

  async createGetPresignedUrl({
    bucket,
    key,
    expiresIn = 120,
  }: {
    bucket?: string;
    key: string;
    expiresIn?: number;
  }): Promise<string> {
    const Bucket = bucket || this.bucketName;

    const command = new GetObjectCommand({ Bucket, Key: key });
    const url = await getSignedUrl(this.s3Client, command, { expiresIn });

    if (!url) {
      throw new InternalServerErrorException('Failed to generate download URL');
    }

    return url;
  }

  // Get File 

  async getFile({ bucket, key }: { bucket?: string; key: string }) {
    const Bucket = bucket || this.bucketName;
    const command = new GetObjectCommand({ Bucket, Key: key });
    return this.s3Client.send(command);
  }

  // Delete Single File 

  async deleteFile({
    bucket,
    key,
  }: {
    bucket?: string;
    key: string;
  }): Promise<DeleteObjectCommandOutput> {
    const Bucket = bucket || this.bucketName;
    const command = new DeleteObjectCommand({ Bucket, Key: key });
    return this.s3Client.send(command);
  }

  // Delete Multiple Files 

  async deleteFiles({
    bucket,
    keys,
    quiet = false,
  }: {
    bucket?: string;
    keys: string[];
    quiet?: boolean;
  }): Promise<DeleteObjectCommandOutput> {
    const Bucket = bucket || this.bucketName;
    const Objects = keys.map((key) => ({ Key: key }));

    const command = new DeleteObjectsCommand({
      Bucket,
      Delete: { Objects, Quiet: quiet },
    });

    return this.s3Client.send(command);
  }
}
