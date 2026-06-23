export type FixOption = {
    id: string;
    name: string;
    color: string;
    score: number;
    insight: string; // The "One Learning Insight"
    resultImage?: string;
};

export type FinishBoard = {
    id: string;
    name: string;
    description: string;
    image: string; // New: Image path
    carcass: string;
    shutter: string;
    shutterFinish: 'Matte' | 'Super Matte' | 'Acrylic' | 'Veneer';
    countertop: string;
    hardware: string;
    backsplash: string;
    lighting: 'Warm' | 'Neutral' | 'Cool';
    colors: {
        base: string;
        accent: string; // This is the target for fixing in Mode B
        neutral: string;
        hardware: string;
    };
    balanceScore: number; // Internal score for Mode B
    tags: string[];
    fixOptions?: FixOption[]; // For Mode B
    // New: Education fields
    bestRecommendationReason?: string;
    improvementTip?: string;
};

export const FINISH_BOARDS: FinishBoard[] = [
    {
        id: 'b1',
        name: 'Japandi Calm',
        description: 'Minimalist blend of Japanese and Scandinavian styles.',
        image: '/assets/design-reset/b1.png',
        carcass: 'Light Oak Laminate',
        shutter: 'Cashmere Grey',
        shutterFinish: 'Super Matte',
        countertop: 'White Quartz',
        hardware: 'Matte Black',
        backsplash: 'KitKat Mosaic White',
        lighting: 'Warm',
        colors: {
            base: '#E5E5E5',
            accent: '#F2E8D5',
            neutral: '#FFFFFF',
            hardware: '#1A1A1A'
        },
        balanceScore: 95,
        tags: ['Balanced'],
        bestRecommendationReason: 'This palette achieves the highest harmony by aligning warm wood tones with soft greys and matte textures, creating a seamless flow associated with luxury Japandi aesthetics.',
        improvementTip: 'Maintain low contrast between large surfaces to enhance the sense of calm.'
    },
    {
        id: 'b2',
        name: 'Industrial Luxe',
        description: 'Raw materials with a sophisticated edge.',
        image: '/assets/design-reset/b2.png',
        carcass: 'Graphite Grey',
        shutter: 'Walnut Veneer',
        shutterFinish: 'Veneer',
        countertop: 'Concrete Finish',
        hardware: 'Brushed Brass',
        backsplash: 'Exposed Brick (Painted White)',
        lighting: 'Neutral',
        colors: {
            base: '#4A4A4A',
            accent: '#8B5A2B',
            neutral: '#A9A9A9',
            hardware: '#D4AF37'
        },
        balanceScore: 92,
        tags: ['Balanced'],
        improvementTip: 'While strong, the contrast between dark cabinets and brass hardware commands attention. Use softer lighting to reduce visual fatigue.'
    },
    {
        id: 'b3',
        name: 'Modern Classic',
        description: 'Timeless elegance with a modern twist.',
        image: '/assets/design-reset/b3.png',
        carcass: 'White Laminate',
        shutter: 'Sage Green',
        shutterFinish: 'Matte',
        countertop: 'Carrara Marble',
        hardware: 'Polished Chrome',
        backsplash: 'Subway Tile',
        lighting: 'Cool',
        colors: {
            base: '#9CAF88',
            accent: '#F5F5F5',
            neutral: '#E0E0E0',
            hardware: '#C0C0C0'
        },
        balanceScore: 88,
        tags: ['Balanced'],
        improvementTip: 'Cool undertones are crisp but can feel clinical. Balancing with slightly warmer flooring could elevate the luxury feel.'
    },
    // Mode B: Intentionally Unbalanced
    {
        id: 'b_err_1',
        name: 'Clashing Undertones',
        description: 'Warm wood meets cool grey in a jarring way.',
        image: '/assets/design-reset/b_err_1.png',
        carcass: 'Warm Cherry',
        shutter: 'Cool Blue-Grey',
        shutterFinish: 'Acrylic',
        countertop: 'Beige Granite',
        hardware: 'Rose Gold',
        backsplash: 'Glass Mosaic',
        lighting: 'Cool',
        colors: {
            base: '#708090', // Cool Slate Grey
            accent: '#CD5C5C', // Indian Red (Clashing Warmth)
            neutral: '#F5F5DC', // Beige
            hardware: '#B76E79'
        },
        balanceScore: 55,
        tags: ['Unbalanced'],
        fixOptions: [
            {
                id: 'opt1',
                name: 'Slate Blue',
                color: '#5D6D7E',
                score: 96,
                insight: 'Excellent harmony. The cool Slate Blue aligns perfectly with the grey base, eliminating the undertone clash.',
                resultImage: '/assets/design-reset/b_err_1_fixed_blue.png'
            },
            {
                id: 'opt2',
                name: 'Neutral Grey',
                color: '#A9A9A9',
                score: 82,
                insight: 'Safe choice. Neutral Grey reduces contrast, but lacks the sophisticated depth of a specific color alignment.',
                resultImage: '/assets/design-reset/b_err_1_fixed_grey.png'
            },
            {
                id: 'opt3',
                name: 'Burnt Orange',
                color: '#CC5500',
                score: 45,
                insight: 'Still unbalanced. Burnt Orange maintains the high-saturation conflict with the cool base tones.',
                resultImage: '/assets/design-reset/b_err_1_fixed_orange.png'
            }
        ]
    },
    // Mode B: Scenario 2 (Hardware Harmony)
    {
        id: 'b_err_2',
        name: 'Mismatched Metals',
        description: 'Warm oak cabinetry clashes with cold chrome hardware.',
        image: '/assets/design-reset/b_err_2.png',
        carcass: 'Honey Oak',
        shutter: 'Solid Oak',
        shutterFinish: 'Veneer',
        countertop: 'White Quartz',
        hardware: 'Polished Chrome',
        backsplash: 'Subway Tile',
        lighting: 'Warm',
        colors: {
            base: '#C68E17', // Warm Oak
            accent: '#C0C0C0', // Chrome (Cold Clash)
            neutral: '#FFFFFF',
            hardware: '#C0C0C0'
        },
        balanceScore: 60,
        tags: ['Unbalanced'],
        fixOptions: [
            {
                id: 'opt1',
                name: 'Brushed Brass',
                color: '#D4AF37',
                score: 98,
                insight: 'Perfect cohesion. The warm brass tones complement the honey oak, creating a rich, unified luxury aesthetic.',
                resultImage: '/assets/design-reset/b_err_2_fixed_brass.png'
            },
            {
                id: 'opt2',
                name: 'Matte Black',
                color: '#1A1A1A',
                score: 85,
                insight: 'A solid contemporary choice. Black adds high contrast which feels industrial, though less warm than brass.',
                resultImage: '/assets/design-reset/b_err_2_fixed_black.png'
            },
            {
                id: 'opt3',
                name: 'Rose Gold',
                color: '#B76E79',
                score: 40,
                insight: 'Undertone conflict. The pinkish hue of rose gold fights with the yellow-orange warmth of the oak.',
                resultImage: '/assets/design-reset/b_err_2_fixed_rosegold.png'
            }
        ]
    }
];

export const getBalanceFeedback = (score: number) => {
    if (score >= 90) return { label: 'Exceptionally Balanced', text: 'Excellent harmony and restraint.' };
    if (score >= 75) return { label: 'Well Balanced', text: 'Strong balance with minor refinements possible.' };
    if (score >= 60) return { label: 'Acceptable', text: 'Generally balanced; watch undertone contrast.' };
    return { label: 'Needs Refinement', text: 'Saturation or contrast disrupts calm.' };
};
