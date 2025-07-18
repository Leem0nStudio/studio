
export interface CivitaiModel {
    name: string;
    urn: string;
}

export const civitaiModels: CivitaiModel[] = [
    { name: 'Realistic Vision V6.0', urn: 'urn:air:sd1:checkpoint:civitai:4201@130072' },
    { name: 'DreamShaper XL', urn: 'urn:air:sdxl:checkpoint:civitai:112902@128713' },
    { name: 'Juggernaut XL', urn: 'urn:air:sdxl:checkpoint:civitai:133005@2 juggernautXL_version6Rundiffusion.safetensors' },
    { name: 'Anime Pastel Dream', urn: 'urn:air:sd1:checkpoint:civitai:23548@33333' },
    { name: 'Cyberrealistic', urn: 'urn:air:sd1:checkpoint:civitai:15003@131118' },
];
