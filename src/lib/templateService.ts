// Firebase Service Layer for Templates
// Handles all Firestore operations for templates and products

import {
    collection,
    doc,
    getDocs,
    getDoc,
    setDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    writeBatch,
    query,
    where
} from 'firebase/firestore';
import { db } from './firebase';
import type { FirestoreTemplate, FirestoreTemplateProduct } from '../types/template';

const TEMPLATES_COLLECTION = 'templates';
const PRODUCTS_COLLECTION = 'template_products';

// ============ TEMPLATES ============

export const getAllTemplates = async (includeInactive = false): Promise<FirestoreTemplate[]> => {
    const templatesRef = collection(db, TEMPLATES_COLLECTION);
    const q = includeInactive
        ? query(templatesRef)
        : query(templatesRef, where('isActive', '==', true));

    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as FirestoreTemplate));
};

export const getTemplateById = async (templateId: string): Promise<FirestoreTemplate | null> => {
    const docRef = doc(db, TEMPLATES_COLLECTION, templateId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as FirestoreTemplate;
    }
    return null;
};

export const createTemplate = async (template: Omit<FirestoreTemplate, 'id'>): Promise<string> => {
    const docRef = await addDoc(collection(db, TEMPLATES_COLLECTION), template);
    return docRef.id;
};

export const updateTemplate = async (templateId: string, updates: Partial<FirestoreTemplate>): Promise<void> => {
    const docRef = doc(db, TEMPLATES_COLLECTION, templateId);
    await updateDoc(docRef, { ...updates, updatedAt: new Date().toISOString() });
};

export const deleteTemplate = async (templateId: string): Promise<void> => {
    // Soft delete - just mark as inactive
    const docRef = doc(db, TEMPLATES_COLLECTION, templateId);
    await updateDoc(docRef, { isActive: false, updatedAt: new Date().toISOString() });
};

// ============ TEMPLATE PRODUCTS ============

export const getProductsByTemplate = async (templateId: string): Promise<FirestoreTemplateProduct[]> => {
    const productsRef = collection(db, PRODUCTS_COLLECTION);
    // Simple query with just templateId filter to avoid composite index requirement
    const q = query(productsRef, where('templateId', '==', templateId));
    const snapshot = await getDocs(q);

    console.log(`[getProductsByTemplate] Found ${snapshot.docs.length} products for template ${templateId}`);

    const products = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as FirestoreTemplateProduct));

    // Sort client-side by room, category, sortOrder
    products.sort((a, b) => {
        if (a.room !== b.room) return a.room.localeCompare(b.room);
        if (a.category !== b.category) return a.category.localeCompare(b.category);
        return (a.sortOrder || 0) - (b.sortOrder || 0);
    });

    return products;
};

export const addProduct = async (product: Omit<FirestoreTemplateProduct, 'id'>): Promise<string> => {
    const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), product);
    return docRef.id;
};

export const updateProduct = async (productDocId: string, updates: Partial<FirestoreTemplateProduct>): Promise<void> => {
    const docRef = doc(db, PRODUCTS_COLLECTION, productDocId);
    await updateDoc(docRef, updates);
};

export const deleteProduct = async (productDocId: string): Promise<void> => {
    const docRef = doc(db, PRODUCTS_COLLECTION, productDocId);
    await deleteDoc(docRef);
};

// ============ BULK OPERATIONS ============

// Delete all products for a template (used before re-importing on edit)
export const deleteProductsByTemplate = async (templateId: string): Promise<void> => {
    const productsRef = collection(db, PRODUCTS_COLLECTION);
    const q = query(productsRef, where('templateId', '==', templateId));
    const snapshot = await getDocs(q);

    if (snapshot.docs.length === 0) return;

    // Firestore batch has a limit of 500 operations
    const batchSize = 500;
    const batches: ReturnType<typeof writeBatch>[] = [];
    let currentBatch = writeBatch(db);
    let operationCount = 0;

    snapshot.docs.forEach(docSnapshot => {
        currentBatch.delete(docSnapshot.ref);
        operationCount++;

        if (operationCount === batchSize) {
            batches.push(currentBatch);
            currentBatch = writeBatch(db);
            operationCount = 0;
        }
    });

    if (operationCount > 0) {
        batches.push(currentBatch);
    }

    // Commit all batches
    await Promise.all(batches.map(batch => batch.commit()));
    console.log(`Deleted ${snapshot.docs.length} products for template ${templateId}`);
};

export const bulkImportProducts = async (products: Omit<FirestoreTemplateProduct, 'id'>[]): Promise<void> => {
    const batch = writeBatch(db);

    products.forEach(product => {
        const docRef = doc(collection(db, PRODUCTS_COLLECTION));
        batch.set(docRef, product);
    });

    await batch.commit();
};

// ============ MIGRATION: Seed from constants.ts ============

export const migrateTemplateToFirestore = async (
    template: {
        id: string;
        name: string;
        description: string;
        style: string;
        baseCost: number;
        features: string[];
        imageUrl: string;
        orientation: string[];
        areaRange: string[];
        layout: string[];
        homeType: string[];
    },
    roomImages: { [roomName: string]: string },
    products: {
        productId: string;
        name: string;
        category: string;
        room: string;
        basePrice: number;
        imageUrl: string;
        description?: string;
        variants: { name: string; priceModifier: number }[];
    }[],
    defaultProductIds: string[],
    createdBy: string
): Promise<void> => {
    const now = new Date().toISOString();

    // Create template document with explicit ID
    const templateDoc: FirestoreTemplate = {
        id: template.id,
        name: template.name,
        description: template.description,
        style: template.style,
        baseCost: template.baseCost,
        features: template.features,
        imageUrl: template.imageUrl,
        orientation: template.orientation as any,
        areaRange: template.areaRange as any,
        layout: template.layout as any,
        homeType: template.homeType,
        roomImages: roomImages,
        categoryImages: {}, // Will be populated later via UI
        createdAt: now,
        createdBy: createdBy,
        updatedAt: now,
        isActive: true
    };

    // Save template with explicit ID
    await setDoc(doc(db, TEMPLATES_COLLECTION, template.id), templateDoc);

    // Save products
    const batch = writeBatch(db);

    products.forEach((product, index) => {
        const productDoc: Omit<FirestoreTemplateProduct, 'id'> = {
            templateId: template.id,
            productId: product.productId,
            name: product.name,
            category: product.category,
            room: product.room,
            basePrice: product.basePrice,
            imageUrl: product.imageUrl,
            description: product.description || '',
            variants: product.variants || [],
            isDefault: defaultProductIds.includes(product.productId),
            sortOrder: index
        };

        const docRef = doc(collection(db, PRODUCTS_COLLECTION));
        batch.set(docRef, productDoc);
    });

    await batch.commit();
};
