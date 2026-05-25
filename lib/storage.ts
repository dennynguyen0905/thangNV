import { join } from 'path'
import { writeFile, mkdir, readFile, unlink, stat } from 'fs/promises'
import { existsSync } from 'fs'

export type MediaType = 'AUDIO' | 'IMAGE' | 'PDF'

export interface StoredFile {
  storageKey: string
  publicUrl: string
  filename: string
  size: number
}

/**
 * Storage abstraction interface.
 * Swap LocalStorageProvider with R2StorageProvider when ready.
 */
export interface StorageProvider {
  upload(buffer: Buffer, filename: string, type: MediaType): Promise<StoredFile>
  delete(storageKey: string): Promise<void>
  getUrl(storageKey: string): string
}

/**
 * Local filesystem storage — MVP implementation.
 * Files are saved to /public/uploads/<type>/<filename>
 */
export class LocalStorageProvider implements StorageProvider {
  private baseDir: string
  private baseUrl: string

  constructor() {
    this.baseDir = join(process.cwd(), 'public', 'uploads')
    this.baseUrl = '/uploads'
  }

  async upload(buffer: Buffer, filename: string, type: MediaType): Promise<StoredFile> {
    const subDir = type.toLowerCase()
    const dir = join(this.baseDir, subDir)

    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true })
    }

    const safeName = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const filePath = join(dir, safeName)
    const storageKey = `${subDir}/${safeName}`

    await writeFile(filePath, buffer)

    const fileStat = await stat(filePath)

    return {
      storageKey,
      publicUrl: `${this.baseUrl}/${storageKey}`,
      filename: filename,
      size: fileStat.size,
    }
  }

  async delete(storageKey: string): Promise<void> {
    const filePath = join(this.baseDir, storageKey)
    if (existsSync(filePath)) {
      await unlink(filePath)
    }
  }

  getUrl(storageKey: string): string {
    return `${this.baseUrl}/${storageKey}`
  }
}

// TODO: Implement R2StorageProvider when ready
// export class R2StorageProvider implements StorageProvider { ... }

// Singleton
export const storage: StorageProvider = new LocalStorageProvider()
