
export interface CivitaiModel {
    name: string;
    urn: string;
    coverImage: string;
    baseModel?: 'SD 1.5' | 'SDXL';
}

// A curated list of popular and stable models from Civitai, categorized by base model type.
export const civitaiModels: CivitaiModel[] = [
    { 
        name: 'Juggernaut XL', 
        urn: 'urn:air:sdxl:checkpoint:civitai:133005@2 juggernautXL_version6Rundiffusion.safetensors',
        coverImage: 'https://placehold.co/150x200.png',
        baseModel: 'SDXL',
    },
    { 
        name: 'DreamShaper XL', 
        urn: 'urn:air:sdxl:checkpoint:civitai:112902@128713',
        coverImage: 'https://placehold.co/150x200.png',
        baseModel: 'SDXL',
    },
    {
        name: 'ProtoVision XL',
        urn: 'urn:air:sdxl:checkpoint:civitai:125703@193638',
        coverImage: 'https://placehold.co/150x200.png',
        baseModel: 'SDXL',
    },
    { 
        name: 'Realistic Vision V6.0', 
        urn: 'urn:air:sd1:checkpoint:civitai:4201@130072',
        coverImage: 'https://placehold.co/150x200.png',
        baseModel: 'SD 1.5',
    },
    { 
        name: 'Cyberrealistic', 
        urn: 'urn:air:sd1:checkpoint:civitai:15003@131118',
        coverImage: 'https://placehold.co/150x200.png',
        baseModel: 'SD 1.5',
    },
    { 
        name: 'Anime Pastel Dream', 
        urn: 'urn:air:sd1:checkpoint:civitai:23548@33333',
        coverImage: 'https://placehold.co/150x200.png',
        baseModel: 'SD 1.5',
    },
    {
        name: 'Art and Eros',
        urn: 'urn:air:sd1:checkpoint:civitai:36532@128892',
        coverImage: 'https://placehold.co/150x200.png',
        baseModel: 'SD 1.5',
    },
    {
        name: 'Photon',
        urn: 'urn:air:sd1:checkpoint:civitai:84728@133465',
        coverImage: 'https://placehold.co/150x200.png',
        baseModel: 'SD 1.5',
    },
    {
        name: 'DreamShaper',
        urn: 'urn:air:sd1:checkpoint:civitai:4384@128713',
        coverImage: 'https://placehold.co/150x200.png',
        baseModel: 'SD 1.5',
    }
];
