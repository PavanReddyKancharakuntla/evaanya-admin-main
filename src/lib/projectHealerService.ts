import { collectionGroup, getDocs, writeBatch } from 'firebase/firestore';
import { db } from './firebase';

interface HealResult {
    projectsScanned: number;
    projectsHealed: number;
    linksFixed: number;
}

/**
 * Scans ALL user projects and updates image links if they point to old URLs for given Product IDs.
 * Use this after a Bulk Asset Map to ensure users see the new images.
 */
export const healProjectLinks = async (
    templateId: string,
    updatedProductIdMap?: Map<string, string>, // productId -> newUrl
    onProgress?: (msg: string) => void
): Promise<HealResult> => {
    const result: HealResult = {
        projectsScanned: 0,
        projectsHealed: 0,
        linksFixed: 0
    };

    try {
        if (onProgress) onProgress('Scanning user projects...');

        // 1. Get ALL projects (collectionGroup query is powerful for subcollections)
        // We filter ideally by templateId to reduce read costs
        // Note: Project interface structure assumed from client app knowledge
        const projectsQuery = collectionGroup(db, 'projects');
        // We can't filter by 'selectedTemplateId' inside a collectionGroup easily without an index.
        // For now, fetch all active projects. Scale risk: High if 10k users.
        // Optimization: Filter client-side.

        const snapshot = await getDocs(projectsQuery);
        result.projectsScanned = snapshot.docs.length;

        const batchSize = 400;
        let batch = writeBatch(db);
        let opCount = 0;
        let batchCommitPromises: Promise<void>[] = [];

        // 2. Fetch latest Product Data (Source of Truth) to compare against
        // If updatedProductIdMap is provided (from assetMapper), use it.
        // Otherwise, fetch fresh form DB.
        let lookupMap = updatedProductIdMap;

        if (!lookupMap) {
            // TODO: Iterate all products for template if map not provided.
            // For now, we assume the caller passes the map from the AssetMapper result context
            // or we skip.
            if (onProgress) onProgress('Skipping heal: No lookup map provided.');
            return result;
        }

        // 3. Iterate Projects
        for (const projectDoc of snapshot.docs) {
            const data = projectDoc.data();

            // Only examine projects using the target template
            if (data.selectedTemplateId !== templateId) continue;

            // Iterate Rooms/Products in the project
            // Structure: data.rooms is an object or array?
            // Based on client code: project.rooms[{ productId, imageUrl ... }]
            // We need to support the exact structure.
            // Assuming data.rooms is an array of objects

            let needsUpdate = false;
            let fixedCount = 0;
            const updatedRooms = Array.isArray(data.rooms) ? [...data.rooms] : [];

            // Deep crawl rooms
            updatedRooms.forEach((roomItem: any) => {
                const pid = roomItem.productId;
                if (pid && lookupMap?.has(pid)) {
                    const newUrl = lookupMap.get(pid);
                    if (newUrl && roomItem.imageUrl !== newUrl) {
                        // FOUND A MATCH THAT NEEDS HEALING
                        roomItem.imageUrl = newUrl;
                        needsUpdate = true;
                        fixedCount++;
                    }
                }
            });

            if (needsUpdate) {
                const ref = projectDoc.ref;
                batch.update(ref, { rooms: updatedRooms, updatedAt: new Date().toISOString() });
                opCount++;
                result.projectsHealed++;
                result.linksFixed += fixedCount;

                if (opCount >= batchSize) {
                    batchCommitPromises.push(batch.commit());
                    batch = writeBatch(db);
                    opCount = 0;
                }
            }
        }

        if (opCount > 0) {
            batchCommitPromises.push(batch.commit());
        }

        if (onProgress) onProgress('Committing heals...');
        await Promise.all(batchCommitPromises);

    } catch (error) {
        console.error('Healer failed', error);
        throw error;
    }

    return result;
};
