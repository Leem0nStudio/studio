
export interface CivitaiModel {
    name: string;
    urn: string;
    coverImage: string;
}

// A curated list of popular and stable models from Civitai
export const civitaiModels: CivitaiModel[] = [
    { 
        name: 'Realistic Vision V6.0', 
        urn: 'urn:air:sd1:checkpoint:civitai:4201@130072',
        coverImage: 'https://placehold.co/150x200.png',
    },
    { 
        name: 'DreamShaper XL', 
        urn: 'urn:air:sdxl:checkpoint:civitai:112902@128713',
        coverImage: 'https://placehold.co/150x200.png',
    },
    { 
        name: 'Juggernaut XL', 
        urn: 'urn:air:sdxl:checkpoint:civitai:133005@2 juggernautXL_version6Rundiffusion.safetensors',
        coverImage: 'https://placehold.co/150x200.png',
    },
    { 
        name: 'Anime Pastel Dream', 
        urn: 'urn:air:sd1:checkpoint:civitai:23548@33333',
        coverImage: 'https://placehold.co/150x200.png',
    },
    { 
        name: 'Cyberrealistic', 
        urn: 'urn:air:sd1:checkpoint:civitai:15003@131118',
        coverImage: 'https://placehold.co/150x200.png',
    },
    {
        name: 'ProtoVision XL',
        urn: 'urn:air:sdxl:checkpoint:civitai:125703@193638',
        coverImage: 'https://placehold.co/150x200.png',
    },
    {
        name: 'Art and Eros',
        urn: 'urn:air:sd1:checkpoint:civitai:36532@128892',
        coverImage: 'https://placehold.co/150x200.png',
    },
];
