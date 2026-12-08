export interface RootDirectory {
    id: number
    name: string
    handle?: FileSystemDirectoryHandle
    files?: File[]
}

const DB_NAME = 'xm_music_web_drives_db'
const STORE_NAME = 'drives'

function getDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1)
        request.onupgradeneeded = () => {
            const db = request.result
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' })
            }
        }
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
    })
}

export async function saveWebDriveToDB(id: number, name: string, handle?: FileSystemDirectoryHandle, files?: File[]) {
    try {
        const db = await getDB()
        const tx = db.transaction(STORE_NAME, 'readwrite')
        tx.objectStore(STORE_NAME).put({ id, name, handle, files })
    } catch (e) {
        console.warn('[webFileSystem] Failed to save drive to IndexedDB:', e)
    }
}

export async function removeWebDriveFromDB(id: number) {
    try {
        const db = await getDB()
        const tx = db.transaction(STORE_NAME, 'readwrite')
        tx.objectStore(STORE_NAME).delete(id)
    } catch (e) {
        console.warn('[webFileSystem] Failed to remove drive from IndexedDB:', e)
    }
}

export async function getAllWebDrivesFromDB(): Promise<RootDirectory[]> {
    try {
        const db = await getDB()
        return new Promise<RootDirectory[]>((resolve) => {
            const tx = db.transaction(STORE_NAME, 'readonly')
            const request = tx.objectStore(STORE_NAME).getAll()
            request.onsuccess = () => {
                const list = request.result || []
                resolve(list.map((item: any) => ({
                    id: item.id,
                    name: item.name,
                    handle: item.handle,
                    files: item.files
                })))
            }
            request.onerror = () => resolve([])
        })
    } catch (e) {
        console.warn('[webFileSystem] Failed to restore drives:', e)
        return []
    }
}
