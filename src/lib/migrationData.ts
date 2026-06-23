// Migration Data: Templates to seed to Firestore
// This file contains the template data extracted from constants.ts for migration

export const MIGRATION_TEMPLATES = [
    {
        template: {
            id: 't-economy',
            name: 'Smart Essentials',
            description: 'Efficient, functional, and stylish. Perfect for modern living.',
            style: 'Modern',
            baseCost: 950000,
            features: ['Laminate finishes', 'Modular storage', 'LED lighting'],
            imageUrl: '/renders/living1.png',
            orientation: ['East Facing', 'West Facing'],
            areaRange: ['1980 sq.ft'],
            layout: ['Spectra'],
            homeType: ['Type 1', 'Type 2'],
        },
        roomImages: {
            'Living Room': '/renders/living1.png',
            'Dining Room': '/renders/dining1.png',
            'Master Bed Room': '/renders/masterbedroom-1.jpg',
            'Children Bed Room': '/renders/cbr_w.png',
            'Guest Bed Room': '/renders/gbr_w.png',
            'Kitchen': '/renders/kitchen1.png',
            'Entrance': '/renders/living1.png'
        },
        products: [
            { productId: 'tvwall-1', name: 'TV Unit', category: 'TV Unit', room: 'Living Room', basePrice: 10400, imageUrl: '/renders/tv-unit.png', description: 'Stylish TV unit with customizable options.', variants: [{ name: 'Open Box', priceModifier: 0 }, { name: 'Profile Shutter', priceModifier: 2500 }] },
            { productId: 'tvwall-2', name: 'TV Wall Panelling', category: 'TV Unit', room: 'Living Room', basePrice: 20025, imageUrl: '/renders/tv-wall-panelling.png', description: 'Elegant wall panelling with stone options.', variants: [{ name: 'Green Stone 1', priceModifier: 0 }, { name: 'Green Stone 2', priceModifier: 0 }] },
            { productId: 'tvwall-3', name: 'Ledge', category: 'TV Unit', room: 'Living Room', basePrice: 4050, imageUrl: '/renders/ledge.png', description: 'Simple and functional ledge design.', variants: [] },
            { productId: 'tvwall-4', name: 'Texture Paint', category: 'TV Unit', room: 'Living Room', basePrice: 40950, imageUrl: '/renders/texture-paint.png', description: 'Premium texture paint for walls.', variants: [] }
        ],
        defaultProductIds: ['tvwall-1', 'tvwall-2', 'tvwall-3', 'tvwall-4']
    },
    {
        template: {
            id: 't-mid',
            name: 'Modern Minimal',
            description: 'Efficient, functional, and stylish. Perfect for modern living.',
            style: 'Modern',
            baseCost: 1600000,
            features: ['Laminate finishes', 'Modular storage', 'LED lighting'],
            imageUrl: '/renders/t-mid/sofa-1.png',
            orientation: ['East Facing', 'West Facing'],
            areaRange: ['2220 sq.ft'],
            layout: ['Spectra'],
            homeType: ['Type 1', 'Type 2', 'NB Type-1', 'NB Type-2', 'SB Type-1', 'SB Type-2'],
        },
        roomImages: {
            'Living Room': '/renders/t-mid/tv-1.png',
            'Dining Room': '/renders/t-mid/vanity-1.png',
            'Master Bed Room': '/renders/t-mid/masterBedroom/backwall-1.png',
            'Children Bed Room': '/renders/t-mid/childrenBedroom/backwall-1.png',
            'Guest Bed Room': '/renders/t-mid/guestBedroom/backwall-1.png',
            'Kitchen': '/renders/t-mid/kitchen-1.png',
            'Entrance': '/renders/t-mid/shoe-rack-1.png'
        },
        products: [
            // Entrance
            { productId: 't-mid-ent-1', name: 'Shoe Rack Cushion', category: 'Shoe Rack', room: 'Entrance', basePrice: 3000, imageUrl: '/renders/t-mid/shoe-rack-1.png', variants: [] },
            { productId: 't-mid-ent-2', name: 'Shoe Rack Main Box', category: 'Shoe Rack', room: 'Entrance', basePrice: 30600, imageUrl: '/renders/t-mid/shoe-rack-1.png', variants: [] },
            { productId: 't-mid-ent-3', name: 'Shoe Rack Side Box', category: 'Shoe Rack', room: 'Entrance', basePrice: 5100, imageUrl: '/renders/t-mid/shoe-rack-1.png', variants: [] },

            // Living Room - TV Unit
            { productId: 't-mid-liv-1', name: 'Framing For TV', category: 'TV Unit', room: 'Living Room', basePrice: 36000, imageUrl: '/renders/t-mid/tv-1.png', variants: [] },
            { productId: 't-mid-liv-2', name: 'Box', category: 'TV Unit', room: 'Living Room', basePrice: 13600, imageUrl: '/renders/t-mid/tv-1.png', variants: [] },
            { productId: 't-mid-liv-3', name: 'Ledge', category: 'TV Unit', room: 'Living Room', basePrice: 3000, imageUrl: '/renders/t-mid/tv-1.png', variants: [] },
            { productId: 't-mid-liv-4', name: 'Profile Light', category: 'TV Unit', room: 'Living Room', basePrice: 21240, imageUrl: '/renders/t-mid/tv-1.png', variants: [] },

            // Living Room - Sofa Back Wall
            { productId: 't-mid-liv-5', name: 'Wall Paneling', category: 'Sofa Back Wall', room: 'Living Room', basePrice: 40500, imageUrl: '/renders/t-mid/sofa-1.png', variants: [] },
            { productId: 't-mid-liv-6', name: 'Profile Light', category: 'Sofa Back Wall', room: 'Living Room', basePrice: 15930, imageUrl: '/renders/t-mid/sofa-1.png', variants: [] },
            { productId: 't-mid-liv-7', name: 'Texture Paint', category: 'Sofa Back Wall', room: 'Living Room', basePrice: 40950, imageUrl: '/renders/t-mid/sofa-1.png', variants: [] },

            // Living Room - Accent Wall
            { productId: 't-mid-liv-8', name: 'Paneling', category: 'Accent Wall', room: 'Living Room', basePrice: 24300, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-liv-9', name: 'Box', category: 'Accent Wall', room: 'Living Room', basePrice: 5950, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-liv-10', name: 'T Patti', category: 'Accent Wall', room: 'Living Room', basePrice: 1800, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-liv-11', name: 'Louvers', category: 'Accent Wall', room: 'Living Room', basePrice: 21600, imageUrl: '/renders/living1.png', variants: [] },

            // Living Room - Vanity unit
            { productId: 't-mid-liv-12', name: 'Texture Paint', category: 'Vanity unit', room: 'Living Room', basePrice: 9450, imageUrl: '/renders/t-mid/vanity-1.png', variants: [] },
            { productId: 't-mid-liv-13', name: 'Tall Box', category: 'Vanity unit', room: 'Living Room', basePrice: 26325, imageUrl: '/renders/t-mid/vanity-1.png', variants: [] },
            { productId: 't-mid-liv-14', name: 'Mirror', category: 'Vanity unit', room: 'Living Room', basePrice: 9000, imageUrl: '/renders/t-mid/vanity-1.png', variants: [] },
            { productId: 't-mid-liv-15', name: 'Counter', category: 'Vanity unit', room: 'Living Room', basePrice: 11250, imageUrl: '/renders/t-mid/vanity-1.png', variants: [] },

            // Dining Room
            { productId: 't-mid-liv-16', name: 'Open Box', category: 'Crockery Unit', room: 'Dining Room', basePrice: 10200, imageUrl: '/renders/dining1.png', variants: [] },
            { productId: 't-mid-liv-17', name: 'Box', category: 'Crockery Unit', room: 'Dining Room', basePrice: 35100, imageUrl: '/renders/dining1.png', variants: [] },
            { productId: 't-mid-liv-18', name: 'Profile Door', category: 'Crockery Unit', room: 'Dining Room', basePrice: 28125, imageUrl: '/renders/dining1.png', variants: [] },
            { productId: 't-mid-liv-19', name: 'Box', category: 'Crockery Unit', room: 'Dining Room', basePrice: 43875, imageUrl: '/renders/dining1.png', variants: [] },
            { productId: 't-mid-liv-20', name: 'Louvers', category: 'Crockery Unit', room: 'Dining Room', basePrice: 14400, imageUrl: '/renders/dining1.png', variants: [] },
            { productId: 't-mid-liv-21', name: 'Profile Light', category: 'Crockery Unit', room: 'Dining Room', basePrice: 7080, imageUrl: '/renders/dining1.png', variants: [] },
            { productId: 't-mid-liv-22', name: 'Mirror', category: 'Crockery Unit', room: 'Dining Room', basePrice: 6000, imageUrl: '/renders/dining1.png', variants: [] },
            { productId: 't-mid-liv-23', name: 'Charcoal Beading', category: 'Crockery Unit Opp Wall', room: 'Dining Room', basePrice: 13200, imageUrl: '/renders/dining1.png', variants: [] },
            { productId: 't-mid-liv-24', name: 'Paneling With Ducco Paint', category: 'Crockery Unit Opp Wall', room: 'Dining Room', basePrice: 32000, imageUrl: '/renders/dining1.png', variants: [] },

            // Kitchen
            { productId: 't-mid-kit-1', name: 'Profile Door', category: 'Kitchen-Profile', room: 'Kitchen', basePrice: 21250, imageUrl: '/renders/t-mid/kitchen-1.png', variants: [] },
            { productId: 't-mid-kit-2', name: 'Bottom Box', category: 'Kitchen-Bottom', room: 'Kitchen', basePrice: 114075, imageUrl: '/renders/t-mid/kitchen-1.png', variants: [] },
            { productId: 't-mid-kit-3', name: 'Tandems', category: 'Kitchen-Accessories', room: 'Kitchen', basePrice: 30000, imageUrl: '/renders/t-mid/kitchen-1.png', variants: [] },
            { productId: 't-mid-kit-4', name: 'Counter Top and Dado', category: 'Granite & Dado', room: 'Kitchen', basePrice: 70000, imageUrl: '/renders/t-mid/kitchen-1.png', variants: [] },
            { productId: 't-mid-kit-5', name: 'Top Box', category: 'Kitchen-Top', room: 'Kitchen', basePrice: 152100, imageUrl: '/renders/t-mid/kitchen-1.png', variants: [] },
            { productId: 't-mid-kit-6', name: 'Wicker Baskets', category: 'Kitchen-Accessories', room: 'Kitchen', basePrice: 12000, imageUrl: '/renders/t-mid/kitchen-1.png', variants: [] },
            { productId: 't-mid-kit-7', name: 'Profile Light', category: 'Kitchen-Lights', room: 'Kitchen', basePrice: 8850, imageUrl: '/renders/t-mid/kitchen-1.png', variants: [] },
            { productId: 't-mid-kit-8', name: 'Kitchen Sink', category: 'Kitchen-Sink', room: 'Kitchen', basePrice: 10000, imageUrl: '/renders/t-mid/kitchen-1.png', variants: [] },
            { productId: 't-mid-kit-9', name: 'Chimney', category: 'Kitchen-Appliances', room: 'Kitchen', basePrice: 20000, imageUrl: '/renders/t-mid/kitchen-1.png', variants: [] },

            // Master Bedroom
            { productId: 't-mid-mbr-1', name: 'Acrylic Paneling', category: 'Bed Back Wall', room: 'Master Bed Room', basePrice: 21600, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-2', name: 'Paneling', category: 'Bed Back Wall', room: 'Master Bed Room', basePrice: 90000, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-3', name: 'Ducco Paint For Paneling', category: 'Bed Back Wall', room: 'Master Bed Room', basePrice: 35000, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-4', name: 'Hand Paint', category: 'Bed Back Wall', room: 'Master Bed Room', basePrice: 10000, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-5', name: 'Dressing Table Box', category: 'Dressing Unit', room: 'Master Bed Room', basePrice: 11700, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-6', name: 'Louvers', category: 'Dressing Unit', room: 'Master Bed Room', basePrice: 14400, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-7', name: 'Box', category: 'Dressing Unit', room: 'Master Bed Room', basePrice: 11900, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-8', name: 'Profile Door', category: 'Dressing Unit', room: 'Master Bed Room', basePrice: 8750, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-9', name: 'Mirror', category: 'Dressing Unit', room: 'Master Bed Room', basePrice: 20250, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-10', name: 'Wardrobe', category: 'Wardrobe', room: 'Master Bed Room', basePrice: 107100, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-11', name: 'Loft', category: 'Wardrobe', room: 'Master Bed Room', basePrice: 21600, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-12', name: 'Charcoal Beading', category: 'TV Unit', room: 'Master Bed Room', basePrice: 8800, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-13', name: 'Louvers', category: 'TV Unit', room: 'Master Bed Room', basePrice: 28800, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-mbr-14', name: 'TV Unit Bottom Box', category: 'TV Unit', room: 'Master Bed Room', basePrice: 8500, imageUrl: '/renders/t-mid/masterBedroom/backwall-1.png', variants: [] },

            // Children Bedroom
            { productId: 't-mid-cbr-1', name: 'Wall Paneling With Cnc', category: 'Bed Back Wall', room: 'Children Bed Room', basePrice: 36000, imageUrl: '/renders/t-mid/childrenBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-cbr-2', name: 'Wardrobe', category: 'Wardrobe', room: 'Children Bed Room', basePrice: 102900, imageUrl: '/renders/t-mid/childrenBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-cbr-3', name: 'Loft', category: 'Wardrobe', room: 'Children Bed Room', basePrice: 22400, imageUrl: '/renders/t-mid/childrenBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-cbr-4', name: 'Profile Light', category: 'Study Unit', room: 'Children Bed Room', basePrice: 4130, imageUrl: '/renders/t-mid/childrenBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-cbr-5', name: 'Table', category: 'Study Unit', room: 'Children Bed Room', basePrice: 7650, imageUrl: '/renders/t-mid/childrenBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-cbr-6', name: 'Storage Box', category: 'Study Unit', room: 'Children Bed Room', basePrice: 15300, imageUrl: '/renders/t-mid/childrenBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-cbr-7', name: 'MIRROR', category: 'Dressing Unit', room: 'Children Bed Room', basePrice: 12600, imageUrl: '/renders/t-mid/childrenBedroom/backwall-1.png', variants: [] },

            // Guest Bedroom
            { productId: 't-mid-gbr-1', name: 'Texture Paint', category: 'Bed Back Wall', room: 'Guest Bed Room', basePrice: 22050, imageUrl: '/renders/t-mid/guestBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-gbr-2', name: 'Bedside Table', category: 'Bed Back Wall', room: 'Guest Bed Room', basePrice: 5100, imageUrl: '/renders/t-mid/guestBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-gbr-3', name: 'Louvers', category: 'Bed Back Wall', room: 'Guest Bed Room', basePrice: 16200, imageUrl: '/renders/t-mid/guestBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-gbr-4', name: 'Mirror', category: 'Dressing Unit', room: 'Guest Bed Room', basePrice: 10800, imageUrl: '/renders/t-mid/guestBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-gbr-5', name: 'Box', category: 'Dressing Unit', room: 'Guest Bed Room', basePrice: 3400, imageUrl: '/renders/t-mid/guestBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-gbr-6', name: 'Box', category: 'Wardrobe', room: 'Guest Bed Room', basePrice: 71400, imageUrl: '/renders/t-mid/guestBedroom/backwall-1.png', variants: [] },
            { productId: 't-mid-gbr-7', name: 'Loft', category: 'Wardrobe', room: 'Guest Bed Room', basePrice: 14400, imageUrl: '/renders/t-mid/guestBedroom/backwall-1.png', variants: [] },

            // Pooja & General
            { productId: 't-mid-pooja-1', name: 'Box', category: 'Pooja', room: 'Entrance', basePrice: 38896, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-pooja-2', name: 'CNC for Back Panel', category: 'Pooja', room: 'Entrance', basePrice: 5000, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-pooja-3', name: 'Profile Door', category: 'Pooja', room: 'Entrance', basePrice: 18850, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-gen-1', name: 'False Ceiling', category: 'Ceiling', room: 'Additionals', basePrice: 97500, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-gen-2', name: 'Electrical Wiring', category: 'Electrical', room: 'Additionals', basePrice: 40000, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-gen-3', name: 'Ceiling Lights', category: 'Electrical', room: 'Additionals', basePrice: 12500, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-gen-4', name: 'Painting', category: 'Finish', room: 'Additionals', basePrice: 55000, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-gen-5', name: 'Curtain Tracks', category: 'Finish', room: 'Additionals', basePrice: 20000, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-gen-6', name: 'Ceiling Fans', category: 'Electrical', room: 'Additionals', basePrice: 18000, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-bath-1', name: 'Shower Partitions', category: 'Bathroom', room: 'Additionals', basePrice: 45000, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-bath-2', name: 'Vanity unit', category: 'Bathroom', room: 'Additionals', basePrice: 45000, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-bath-3', name: 'Bathroom Accessories', category: 'Bathroom', room: 'Additionals', basePrice: 22500, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-bath-4', name: 'Exhaust Fans', category: 'Bathroom', room: 'Additionals', basePrice: 6000, imageUrl: '/renders/living1.png', variants: [] },
            { productId: 't-mid-bath-5', name: 'Mirrors', category: 'Bathroom', room: 'Additionals', basePrice: 7500, imageUrl: '/renders/living1.png', variants: [] },
        ],
        defaultProductIds: [
            't-mid-ent-2', 't-mid-ent-3',
            't-mid-liv-1', 't-mid-liv-2', 't-mid-liv-3', 't-mid-liv-5',
            't-mid-liv-8', 't-mid-liv-9', 't-mid-liv-10', 't-mid-liv-11',
            't-mid-liv-12', 't-mid-liv-13', 't-mid-liv-14', 't-mid-liv-15',
            't-mid-liv-16', 't-mid-liv-17', 't-mid-liv-18', 't-mid-liv-19', 't-mid-liv-20',
            't-mid-liv-23', 't-mid-liv-24',
            't-mid-kit-1', 't-mid-kit-2', 't-mid-kit-3', 't-mid-kit-4', 't-mid-kit-5', 't-mid-kit-7', 't-mid-kit-8',
            't-mid-pooja-1', 't-mid-pooja-3',
            't-mid-mbr-2', 't-mid-mbr-3', 't-mid-mbr-5', 't-mid-mbr-6', 't-mid-mbr-7', 't-mid-mbr-8', 't-mid-mbr-9',
            't-mid-mbr-10', 't-mid-mbr-11', 't-mid-mbr-12', 't-mid-mbr-13', 't-mid-mbr-14',
            't-mid-cbr-1', 't-mid-cbr-2', 't-mid-cbr-3', 't-mid-cbr-5', 't-mid-cbr-6', 't-mid-cbr-7',
            't-mid-gbr-1', 't-mid-gbr-2', 't-mid-gbr-3', 't-mid-gbr-4', 't-mid-gbr-5', 't-mid-gbr-6', 't-mid-gbr-7',
        ]
    }
];
