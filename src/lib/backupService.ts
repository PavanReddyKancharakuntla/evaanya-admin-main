import {
    doc,
    setDoc,
    writeBatch,
    collection
} from 'firebase/firestore';
import {
    ref,
    uploadString,
    getDownloadURL,
    listAll,
    getMetadata
} from 'firebase/storage';
import { db, storage } from './firebase';
import { getAllTemplates, getProductsByTemplate } from './templateService';
import { getAllRoomConfigs, saveRoomConfig } from './roomCategoryService';
import type { FirestoreTemplate, FirestoreTemplateProduct } from '../types/template';
import type { RoomConfig } from './roomCategoryService';

// Types for Backup Structure
export interface SystemBackup {
    version: '1.0';
    timestamp: string;
    createdBy: string;
    description?: string;
    data: {
        templates: FirestoreTemplate[];
        products: Record<string, FirestoreTemplateProduct[]>; // templateId -> products[]
        roomConfigs: RoomConfig[];
    }
}

export interface CloudBackupMetadata {
    name: string;
    fullPath: string;
    timeCreated: string;
    url: string;
}

const BACKUP_STORAGE_PATH = 'backups';

// ================== BACKUP ==================

/**
 * Creates a full JSON snapshot of the system
 */
export const createSystemSnapshot = async (userEmail: string): Promise<SystemBackup> => {
    // 1. Fetch Room Configs
    const roomConfigs = await getAllRoomConfigs();

    // 2. Fetch Templates
    const templates = await getAllTemplates(true); // Include inactive

    // 3. Fetch Products for EACH template
    const productsMap: Record<string, FirestoreTemplateProduct[]> = {};

    // Process sequentially to be safe with connections, could be Promise.all for speed
    for (const t of templates) {
        const products = await getProductsByTemplate(t.id);
        productsMap[t.id] = products;
    }

    return {
        version: '1.0',
        timestamp: new Date().toISOString(),
        createdBy: userEmail,
        data: {
            templates,
            products: productsMap,
            roomConfigs
        }
    };
};

/**
 * Uploads a backup JSON to Firebase Storage
 */
export const uploadBackupToCloud = async (backup: SystemBackup): Promise<CloudBackupMetadata> => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `backup_${timestamp}.json`;
    const storageRef = ref(storage, `${BACKUP_STORAGE_PATH}/${fileName}`);

    const jsonString = JSON.stringify(backup, null, 2);

    await uploadString(storageRef, jsonString, 'raw', {
        contentType: 'application/json',
        customMetadata: {
            createdBy: backup.createdBy,
            timestamp: backup.timestamp
        }
    });

    const url = await getDownloadURL(storageRef);

    return {
        name: fileName,
        fullPath: storageRef.fullPath,
        timeCreated: backup.timestamp,
        url
    };
};

/**
 * Lists all backups available in the cloud
 */
export const listCloudBackups = async (): Promise<CloudBackupMetadata[]> => {
    const listRef = ref(storage, BACKUP_STORAGE_PATH);
    const res = await listAll(listRef);

    const backups = await Promise.all(res.items.map(async (itemRef) => {
        const url = await getDownloadURL(itemRef);
        const meta = await getMetadata(itemRef);

        return {
            name: itemRef.name,
            fullPath: itemRef.fullPath,
            timeCreated: meta.timeCreated,
            url
        };
    }));

    // Sort by newest first
    return backups.sort((a, b) =>
        new Date(b.timeCreated).getTime() - new Date(a.timeCreated).getTime()
    );
};

// ================== RESTORE ==================

/**
 * Restores the entire system from a backup object
 */
// Helper to split array into chunks
const chunkArray = <T>(array: T[], size: number): T[][] => {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
        chunks.push(array.slice(i, i + size));
    }
    return chunks;
};

/**
 * Restores the entire system from a backup object
 */
export const restoreSystemFromSnapshot = async (backup: SystemBackup): Promise<void> => {
    if (backup.version !== '1.0') {
        throw new Error(`Unsupported backup version: ${backup.version}`);
    }

    const { templates, products, roomConfigs } = backup.data;

    // 1. Restore Room Configs (Overwrite Scheme)
    for (const config of roomConfigs) {
        await saveRoomConfig(config);
    }

    // 2. Restore Templates & Products
    // We treat this as an UPSERT - if ID exists, it updates. If new, it creates.
    for (const tmpl of templates) {
        // Restore Template Doc
        await setDoc(doc(db, 'templates', tmpl.id), tmpl);

        // --- SAFE DELETE EXISTING PRODUCTS (Batch Chunks) ---
        const oldProducts = await getProductsByTemplate(tmpl.id);
        const productsToDelete = oldProducts.filter(p => p.id); // Only ones with IDs can be deleted

        // Split into chunks of 400 (well under 500 limit)
        const deleteChunks = chunkArray(productsToDelete, 400);

        for (const chunk of deleteChunks) {
            const batch = writeBatch(db);
            chunk.forEach(p => {
                if (p.id) batch.delete(doc(db, 'template_products', p.id));
            });
            await batch.commit();
        }

        // --- SAFE INSERT BACKUP PRODUCTS (Batch Chunks) ---
        const backupProducts = products[tmpl.id] || [];
        const insertChunks = chunkArray(backupProducts, 400);

        for (const chunk of insertChunks) {
            const batch = writeBatch(db);
            chunk.forEach(prod => {
                if (prod.id) {
                    const productRef = doc(db, 'template_products', prod.id);
                    batch.set(productRef, prod);
                } else {
                    // Fallback if ID is missing (should not happen in valid backup)
                    const newRef = doc(collection(db, 'template_products'));
                    batch.set(newRef, prod);
                }
            });
            await batch.commit();
        }
    }
};

/**
 * Helper to download JSON file in browser
 */
export const downloadBackupFile = (backup: SystemBackup) => {
    const jsonString = JSON.stringify(backup, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `evaanya_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
