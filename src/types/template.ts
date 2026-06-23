// Firestore Template Types
// These interfaces define the schema for templates stored in Firebase Firestore

export interface FirestoreTemplate {
    id: string;
    name: string;
    description: string;
    style: string;
    baseCost: number;
    features: string[];
    imageUrl: string;

    // Multi-value filters - template matches if user selection is in array
    orientation: ('East Facing' | 'West Facing')[];
    areaRange: ('1980 sq.ft' | '2210 sq.ft' | '2220 sq.ft')[];
    layout: ('Spectra' | 'Loft' | 'Landmark' | 'Broadway')[];
    homeType: string[];

    // Room preview images
    roomImages: {
        [roomName: string]: string; // Room name -> Image URL
    };

    // Category preview images (for scroll-based category preview)
    categoryImages: {
        [roomName: string]: {
            [categoryName: string]: string; // Category name -> Image URL
        };
    };

    // Metadata
    createdAt: string;
    createdBy: string;
    updatedAt: string;
    isActive: boolean;
}

export interface FirestoreTemplateProduct {
    id?: string; // Firestore doc ID
    templateId: string;
    productId: string;
    name: string;
    category: string;
    room: string;
    basePrice: number;
    imageUrl: string;
    description?: string;
    materials?: string; // e.g., "BWP Ply | Laminate"

    // Product Dimensions
    dimensionsFt?: string;    // Source: "3.5x4" or "3.5x1x2.5"
    dimensionsFtIn?: string;  // Converted: "3' 6" x 4' 0""
    dimensionsMm?: string;    // Converted: "1067 x 1219 mm"
    measurementDimensions?: string; // Extra field from CSV

    // Unit details
    unit?: string;
    quantity?: number;
    noOfUnits?: number;
    pricePerUnit?: number;

    variants: { name: string; priceModifier: number }[];
    isDefault: boolean; // If true, included in cart by default
    defaultVariant?: string;
    sortOrder: number; // For ordering within category
}

// Helper type for CSV import
export interface CsvProductRow {
    productId: string;
    name: string;
    category: string;
    room: string;
    basePrice: string | number;
    imageUrl: string;
    description?: string;
    isDefault: string | boolean;
    variants?: string; // Format: "Name1:Price1|Name2:Price2"
}
