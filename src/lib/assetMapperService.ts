import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, query, where, getDocs, writeBatch, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, storage } from './firebase';
import type { FirestoreTemplateProduct, FirestoreTemplate } from '../types/template';

export interface AssetMappingResult {
    totalFiles: number;
    matchedProducts: number;
    matchedRooms: number;
    uploadedFiles: number;
    failedFiles: number;
    errors: string[];
}

/**
 * Normalizes strings for loose matching (lowercase, trim, single spaces, remove special chars)
 */
const normalize = (str: string) => str.toLowerCase().trim().replace(/\s+/g, ' ').replace(/[^a-z0-9 ]/g, '');

/**
 * Service to Map Local Files -> Firestore Products/Template -> Firebase Storage
 */
export const mapAssetsToTemplate = async (
    templateId: string,
    files: File[],
    onProgress?: (progress: number, status: string) => void
): Promise<AssetMappingResult> => {
    const result: AssetMappingResult = {
        totalFiles: files.length,
        matchedProducts: 0,
        matchedRooms: 0,
        uploadedFiles: 0,
        failedFiles: 0,
        errors: []
    };

    try {
        // 1. Fetch Template & Products
        if (onProgress) onProgress(5, 'Fetching template data...');

        // Fetch Template for Room Images
        const templateRef = doc(db, 'templates', templateId);
        const templateSnap = await getDoc(templateRef);
        if (!templateSnap.exists()) throw new Error('Template not found');
        const templateData = templateSnap.data() as FirestoreTemplate;
        const currentRoomImages = templateData.roomImages || {};

        // Fetch Products
        if (onProgress) onProgress(10, 'Fetching products...');
        const productsRef = collection(db, 'template_products');
        const q = query(productsRef, where('templateId', '==', templateId));
        const snapshot = await getDocs(q);

        const products = snapshot.docs.map(d => ({
            id: d.id,
            ...d.data()
        })) as FirestoreTemplateProduct[];

        // 2. Indexing
        // Products: [normalized_room][normalized_category] -> Product[]
        const productIndex: Record<string, Record<string, FirestoreTemplateProduct[]>> = {};
        products.forEach(p => {
            const rKey = normalize(p.room);
            const cKey = normalize(p.category);

            if (!productIndex[rKey]) productIndex[rKey] = {};
            if (!productIndex[rKey][cKey]) productIndex[rKey][cKey] = [];
            productIndex[rKey][cKey].push(p);
        });

        // 3. Process Files
        const uploadTasks: Promise<void>[] = [];
        const productUpdates: { productId: string; newUrl: string }[] = [];
        const roomUpdates: Record<string, string> = {}; // RoomName -> NewURL

        let processedCount = 0;

        for (const file of files) {
            // file.webkitRelativePath: "RootFolder/Room/File.jpg" OR "RootFolder/Room.jpg"
            const pathParts = file.webkitRelativePath.split('/');
            const fileName = pathParts[pathParts.length - 1];
            const nameNoExt = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;

            // CASE A: Room Preview Image (Depth typically 2: "Template/Living Room.jpg")
            if (pathParts.length === 2) {
                // Check if filename matches a known room in the template (heuristic: room exists if it has products?)
                // Or simply check if we have any products for this room name?
                // Better: Check against a list of Standard Rooms or just proceed if it looks like a room.
                // Let's normalize nameNoExt and see if it matches any room key in our product index.

                // We trust the user: if filename is "Living Room.jpg", it's likely a room image.
                // We will upload it and prepare to update template.roomImages key.
                // To maintain casing, we need the original room name. 
                // We can find matching room name from products?

                // Find original room name from product index keys? 
                // Actually, the template might not have products for that room yet if it's new.
                // We will use the file name (formatted) as the map key. 
                // Ideally we match it to standard room names if possible.

                // Upload Task
                result.matchedRooms++;
                uploadTasks.push((async () => {
                    try {
                        const storagePath = `templates/${templateId}/previews/${fileName}`;
                        const storageRef = ref(storage, storagePath);
                        await uploadBytes(storageRef, file);
                        const url = await getDownloadURL(storageRef);

                        roomUpdates[nameNoExt] = url; // Use filename (without ext) as Room Key
                        result.uploadedFiles++;
                    } catch (err: any) {
                        result.failedFiles++;
                        result.errors.push(`Failed to upload room image ${fileName}: ${err.message}`);
                    }
                })());
                continue;
            }

            // CASE B: Product Image (Depth >= 3: "Template/Living Room/TV Unit.jpg")
            if (pathParts.length >= 3) {
                const roomName = pathParts[pathParts.length - 2];
                const categoryName = nameNoExt;

                const rKey = normalize(roomName);
                const cKey = normalize(categoryName);

                const matchedProducts = productIndex[rKey]?.[cKey];

                if (matchedProducts && matchedProducts.length > 0) {
                    result.matchedProducts += matchedProducts.length;

                    uploadTasks.push((async () => {
                        try {
                            const storagePath = `templates/${templateId}/${roomName}/${fileName}`;
                            const storageRef = ref(storage, storagePath);
                            await uploadBytes(storageRef, file);
                            const url = await getDownloadURL(storageRef);

                            matchedProducts.forEach(p => {
                                productUpdates.push({ productId: p.id!, newUrl: url });
                            });

                            result.uploadedFiles++;
                        } catch (err: any) {
                            result.failedFiles++;
                            result.errors.push(`Failed to upload product ${fileName}: ${err.message}`);
                        } finally {
                            processedCount++;
                            if (onProgress) {
                                const percent = 10 + Math.round((processedCount / files.length) * 60);
                                onProgress(percent, `Uploading ${processedCount}/${files.length}...`);
                            }
                        }
                    })());
                }
                continue;
            }
        }

        await Promise.all(uploadTasks);

        // 4. Batch Updates
        if (onProgress) onProgress(80, 'Updating database records...');

        // A. Update Template Room Images
        if (Object.keys(roomUpdates).length > 0) {
            // Merge with existing
            const newRoomImages = { ...currentRoomImages, ...roomUpdates };
            await updateDoc(templateRef, { roomImages: newRoomImages });
        }

        // B. Update Products
        const chunkSize = 400;
        for (let i = 0; i < productUpdates.length; i += chunkSize) {
            const chunk = productUpdates.slice(i, i + chunkSize);
            const batch = writeBatch(db);
            chunk.forEach(update => {
                const ref = doc(db, 'template_products', update.productId);
                batch.update(ref, { imageUrl: update.newUrl });
            });
            await batch.commit();
        }

        if (onProgress) onProgress(100, 'Done!');

    } catch (error: any) {
        result.errors.push(`Critical Error: ${error.message}`);
    }

    return result;
};
