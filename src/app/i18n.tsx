'use client';

import React, { createContext, useState, useContext, useEffect } from 'react';
import { useUserData } from '@/hooks/useUserData';
import { isFirebaseConfigured } from '@/lib/firebase';

const translations = {
  en: {
    // General
    'error': 'Error',
    'success': 'Success',
    'none': 'None',
    'back': 'Back',
    'next': 'Next',
    'save': 'Save',
    'load': 'Load',
    'copy': 'Copy',
    'cancel': 'Cancel',
    'close': 'Close',
    'view': 'View',
    'import': 'Import',
    'language': 'Language',
    'translate': 'Translate',
    'preview': 'Preview',
    'details': 'Details',
    'story': 'Story',
    'prompt': 'Prompt',
    'negativePrompt': 'Negative Prompt',
    'generationDetails': 'Generation Details',
    'editImagePrompt': 'Edit in Creator',
    'editBaseCharacter': 'Edit Base Traits',
    'baseCharacter': 'Base Character',
    'baseCharacterDesc': 'Edit the core traits of this character. This will not affect existing images.',
    'delete': 'Delete',
    'characters': 'Characters',
    'dataPacks': 'Data Packs',
    'profile': 'Profile',
    'settings': 'Settings',
    'signOut': 'Sign Out',
    'signIn': 'Sign In',
    'signUp': 'Sign Up',
    'email': 'Email',
    'password': 'Password',
    'confirmPassword': 'Confirm Password',
    'orContinueWith': 'Or continue with',
    'noAccountPrompt': "Don't have an account?",
    'alreadyHaveAccount': "Already have an account?",
    'createAnAccount': "Create an Account",
    'createAnAccountDesc': "Enter your email below to create your account.",
    'signInWithGoogle': 'Sign In with Google',
    'signInPrompt': 'Welcome!',
    'signInPromptDesc': 'Sign in to begin creating and managing your characters.',
    'myDashboard': 'My Dashboard',
    'viewDetails': 'View Details',
    'publish': 'Publish',
    'loading': 'Loading',
    'areYouSure': 'Are you sure?',
    'areYouSureDesc': 'This will permanently delete the character "{name}". This action cannot be undone.',
    'areYouSureDescCollection': 'This will remove the collection "{name}" from all associated characters. The characters themselves will not be deleted.',
    'proFeature': 'Pro Feature',
    'proFeatureDesc': 'This is a Pro feature. Please provide an API Key in your profile to unlock.',
    'goToProfile': 'Go to Profile',
    'noImagesFound': 'No Images Found',
    'noImagesFoundDesc': 'This character has no images. Please add an image in the editor before publishing.',
    'newCollectionPlaceholder': 'Enter new collection name...',
    'createCollection': '+ Create New Collection',
    'generate': 'Generate',
    'showContent': 'Show Content',
    'nsfwContentWarning': 'This content is marked as potentially sensitive.',
    'markAsNsfw': 'Mark as NSFW',
    
    // Toggle Language
    'toggleLanguage': 'Change language',

    // Feed Page
    'communityFeed': 'Community Feed',
    'noPublicCharacters': 'The Community Feed is Quiet...',
    'noPublicCharactersDesc': 'Be the first to publish a character!',
    'backToFeed': 'Back to Feed',
    'creatorHome': 'Creator',

    // Creator Page
    'characterCreator': 'Character Creator',
    'newCharacter': 'New Character',
    'characterDetails': 'Character Details',
    'characterName': 'Character Name',
    'characterNamePlaceholder': 'My Awesome Character',
    'promptPreview': 'Prompt Preview',
    'loadCharacter': 'Load Character',
    'loadCharacterDesc': 'Load a previously saved character to continue editing.',
    'noCharactersSaved': 'No characters saved yet.',
    'saveCharacter': 'Save Character',
    'confirmSave': 'Confirm Save',
    'confirmSaveDesc': 'Are you sure you want to save "{name}"?',
    'saveAndExit': 'Save and Exit',
    'toggleContentMode': 'Switch to {mode} mode',

    // Gallery Page
    'characterGallery': 'Character Gallery',
    'noStory': 'No story generated yet.',
    'noCharactersFound': 'No Characters Found',
    'noCharactersFoundDesc': "You haven't saved any characters yet.",
    'createACharacter': 'Create a Character',
    'characterPrompt': 'Character Prompt',
    'characterPromptDesc': 'View the original prompt and use AI to improve it.',
    'originalPrompt': 'Original Prompt',
    'improving': 'Improving...',
    'improveWithAi': 'Improve with AI',
    'improvedPrompt': 'Improved Prompt',
    'generating': 'Generating...',
    'storyFor': 'Story: {name}',
    'storyDesc': 'Generate or view the backstory for your character.',
    'regenerateStory': 'Regenerate Story',
    'generateStory': 'Generate Story',
    'writingStory': 'Writing a story...',
    'translating': 'Translating...',
    'allCharacters': 'All',
    'noCharactersInCollection': 'No Characters in this Collection',
    'noCharactersInCollectionDesc': 'You have not added any characters to the "{collection}" collection yet.',
    'publishToFeed': 'Publish "{name}" to the Feed',
    'publishToFeedDesc': 'Add a title and description for your public post. Choose a featured image.',
    'postTitle': 'Post Title',
    'postDescription': 'Description (Optional)',
    'postDescriptionPlaceholder': 'Say something about your character...',
    'selectFeaturedImage': 'Select Featured Image',
    
    // Generate Page
    'generateImages': 'Generate Images',
    'generateImagesDesc': 'Use your characters and prompts to generate new images.',
    'characterSelection': 'Character Selection',
    'characterSelectionDesc': 'Choose one of your saved characters as a base.',
    'characterSelectionPlaceholder': 'Select a character...',
    'promptPlaceholder': 'A beautiful illustration of...',
    'negativePromptPlaceholder': '(worst quality, low quality)...',
    'selectCharacterToViewImages': 'Select a character to view their images',
    'characterImagesDesc': 'Images generated for this character will appear here.',


    // Edit Page
    'editCharacter': 'Edit Character',
    'editCharacterDesc': 'Update the details for your character.',
    'characterImages': 'Character Images',
    'addImage': 'Add Image',
    'saveChanges': 'Save Changes',
    'characterNotFound': 'Character Not Found',
    'characterNotFoundDesc': 'The character you are looking for does not exist.',
    'backToGallery': 'Back to Gallery',
    'collection': 'Collection',
    'collectionPlaceholder': 'Select a collection...',

    // Profile Page
    'apiKeyManagement': 'API Key Management',
    'googleApiKeyManagement': 'Google AI API Key',
    'civitaiApiKeyManagement': 'Civitai API Key',
    'civitaiApiKeyManagementDesc': 'Provide your Civitai API key to generate images.',
    'civitaiApiKeyPlaceholder': 'Enter your Civitai API key',
    'apiKeyManagementDesc': 'Provide your own Google AI API key to use the generative features. This key is stored securely in your user profile.',
    'apiKeyPlaceholder': 'Enter your Google AI API key',
    'saveKey': 'Save Key',
    'deleteKey': 'Delete Key',
    'existingDataPacks': 'Existing Data Packs',
    'existingDataPacksDesc': 'Manage your custom data packs.',
    'viewing': 'Viewing: {name}',
    'noDataPacks': 'No data packs imported yet.',
    'collectionManagement': 'Collection Management',
    'collectionManagementDesc': 'View and manage your character collections.',
    'noCollections': 'No collections created yet.',
    'createNewDataPack': 'Create New Data Pack',
    
    // Store Page
    'store': 'Store',
    'premium': 'Premium',
    'acquire': 'Acquire',
    'acquired': 'Acquired',
    'acquiring': 'Acquiring...',
    'proFeatureStoreDesc': 'Acquiring premium packs is a Pro feature. Please add an API Key in your profile to unlock the store.',
    'accessDenied': 'Access Denied',
    'mustBeLoggedIn': 'You must be logged in to do that.',
    'mustBeLoggedInStore': 'You must be logged in to view the store.',
    'GothicFantasySet': 'Gothic Fantasy Set',
    'GothicFantasySet_desc': 'Armor and styles for dark knights and sorcerers.',
    'CyberpunkMaidensSet': 'Cyberpunk Maidens Set',
    'CyberpunkMaidensSet_desc': 'Outfits for futuristic heroines and hackers.',

    // Toasts
    'passwordsDoNotMatch': "Passwords do not match.",
    'toastApiKeyMissing': 'Google AI API Key is missing. Please set it in your profile.',
    'toastCivitaiApiKeyMissing': 'Civitai API Key Missing. Please set your Civitai API key in your profile.',
    'toastApiKeySaved': 'Google AI API Key Saved!',
    'toastCivitaiApiKeySaved': 'Civitai API Key Saved!',
    'toastApiKeySavedDesc': 'Your key has been saved.',
    'toastApiKeyDeleted': 'Google AI API Key Deleted!',
    'toastCivitaiApiKeyDeleted': 'Civitai API Key Deleted!',
    'toastApiKeyDeletedDesc': 'Your key has been removed.',
    'toastPromptImproved': 'Prompt improved!',
    'toastPromptImprovedDesc': 'The AI has refined your prompt.',
    'toastPromptImproveError': 'Could not improve the prompt at this time.',
    'toastNameCharacterError': 'Please name your character before saving.',
    'toastCopied': 'Copied to clipboard!',
    'toastModeChanged': 'Mode changed to {mode}',
    'toastModeChangedDesc': 'Character options have been updated.',
    'errorLoading': 'Could not load {entity}.',
    'toastDeleted': 'Deleted!',
    'toastDeletedDesc': 'Character was deleted.',
    'toastImageAdded': 'Image Added!',
    'toastFileReadError': 'Failed to read the file.',
    'toastCharacterUpdated': 'Character Updated!',
    'toastCharacterUpdatedDesc': '"{name}" has been saved.',
    'toastStoryError': 'Could not write a story for this character.',
    'toastTranslateError': 'Could not translate the story.',
    'toastPackAcquiredSuccess': 'Pack "{name}" acquired and added to your collection!',
    'toastPackDeletedSuccess': 'Data pack was deleted.',
    'toastCollectionRemoved': 'Collection Removed',
    'toastCollectionRemovedDesc': 'The "{name}" collection has been removed from all characters.',
    'toastCharacterLoaded': 'Character Loaded!',
    'toastCharacterLoadedDesc': 'Loaded "{name}".',
    'toastCharacterSaved': 'Character Saved!',
    'toastCharacterSavedDesc': '"{name}" has been saved.',
    'toastCharacterRandomized': 'Character randomized!',
    'toastPublishSuccess': 'Published!',
    'toastPublishSuccessDesc': '"{name}" is now live on the community feed.',
    'toastPublishError': 'Title and featured image are required to publish.',
    'toastPublishFailed': 'Publishing failed. Please try again.',
    'toastCharacterSelectionError': 'Please select a character to generate an image.',
    'toastGenerationStarted': 'Generation Started!',
    'toastGenerationStartedDesc': 'Your image is being created. Check back here in a moment.',
    'toastImageDeleted': 'Image Deleted',
    'toastImageDeletedDesc': 'The image has been removed from this character.',

  },
  es: {
    // General
    'error': 'Error',
    'success': 'Éxito',
    'none': 'Ninguno',
    'back': 'Atrás',
    'next': 'Siguiente',
    'save': 'Guardar',
    'load': 'Cargar',
    'copy': 'Copiar',
    'cancel': 'Cancelar',
    'close': 'Cerrar',
    'view': 'Ver',
    'import': 'Importar',
    'language': 'Idioma',
    'translate': 'Traducir',
    'preview': 'Previsualización',
    'details': 'Detalles',
    'story': 'Historia',
    'prompt': 'Prompt',
    'negativePrompt': 'Prompt Negativo',
    'generationDetails': 'Detalles de Generación',
    'editImagePrompt': 'Editar en el Creador',
    'editBaseCharacter': 'Editar Rasgos Base',
    'baseCharacter': 'Personaje Base',
    'baseCharacterDesc': 'Edita los rasgos principales de este personaje. Esto no afectará a las imágenes existentes.',
    'delete': 'Eliminar',
    'characters': 'Personajes',
    'dataPacks': 'Paquetes de Datos',
    'profile': 'Perfil',
    'settings': 'Configuración',
    'signOut': 'Cerrar Sesión',
    'signIn': 'Iniciar Sesión',
    'signUp': 'Registrarse',
    'email': 'Correo Electrónico',
    'password': 'Contraseña',
    'confirmPassword': 'Confirmar Contraseña',
    'orContinueWith': 'O continuar con',
    'noAccountPrompt': '¿No tienes una cuenta?',
    'alreadyHaveAccount': '¿Ya tienes una cuenta?',
    'createAnAccount': 'Crear una Cuenta',
    'createAnAccountDesc': 'Ingresa tu correo electrónico a continuación para crear tu cuenta.',
    'signInWithGoogle': 'Iniciar Sesión con Google',
    'signInPrompt': '¡Bienvenido!',
    'signInPromptDesc': 'Inicia sesión para comenzar a crear y gestionar tus personajes.',
    'myDashboard': 'Mi Panel',
    'viewDetails': 'Ver Detalles',
    'publish': 'Publicar',
    'loading': 'Cargando',
    'areYouSure': '¿Estás seguro?',
    'areYouSureDesc': 'Esto eliminará permanentemente el personaje "{name}". Esta acción no se puede deshacer.',
    'areYouSureDescCollection': 'Esto eliminará la colección "{name}" de todos los personajes asociados. Los personajes en sí no serán eliminados.',
    'proFeature': 'Función Pro',
    'proFeatureDesc': 'Esta es una función Pro. Por favor, proporciona una clave de API en tu perfil para desbloquear.',
    'goToProfile': 'Ir al Perfil',
    'noImagesFound': 'No se Encontraron Imágenes',
    'noImagesFoundDesc': 'Este personaje no tiene imágenes. Por favor, añade una imagen en el editor antes de publicar.',
    'newCollectionPlaceholder': 'Introduce el nombre de la nueva colección...',
    'createCollection': '+ Crear Nueva Colección',
    'generate': 'Generar',
    'showContent': 'Mostrar Contenido',
    'nsfwContentWarning': 'Este contenido está marcado como potencialmente sensible.',
    'markAsNsfw': 'Marcar como NSFW',

    // Toggle Language
    'toggleLanguage': 'Cambiar idioma',

    // Feed Page
    'communityFeed': 'Feed de la Comunidad',
    'noPublicCharacters': 'El Feed de la Comunidad está en Calma...',
    'noPublicCharactersDesc': '¡Sé el primero en publicar un personaje!',
    'backToFeed': 'Volver al Feed',
    'creatorHome': 'Creador',

    // Creator Page
    'characterCreator': 'Creador de Personajes',
    'newCharacter': 'Nuevo Personaje',
    'characterDetails': 'Detalles del Personaje',
    'characterName': 'Nombre del Personaje',
    'characterNamePlaceholder': 'Mi Personaje Increíble',
    'promptPreview': 'Vista Previa del Prompt',
    'loadCharacter': 'Cargar Personaje',
    'loadCharacterDesc': 'Carga un personaje guardado previamente para continuar editando.',
    'noCharactersSaved': 'Aún no hay personajes guardados.',
    'saveCharacter': 'Guardar Personaje',
    'confirmSave': 'Confirmar Guardado',
    'confirmSaveDesc': '¿Estás seguro de que quieres guardar "{name}"?',
    'saveAndExit': 'Guardar y Salir',
    'toggleContentMode': 'Cambiar a modo {mode}',

    // Gallery Page
    'characterGallery': 'Galería de Personajes',
    'noStory': 'Aún no se ha generado una historia.',
    'noCharactersFound': 'No se Encontraron Personajes',
    'noCharactersFoundDesc': 'Aún no has guardado ningún personaje.',
    'createACharacter': 'Crear un Personaje',
    'characterPrompt': 'Prompt del Personaje',
    'characterPromptDesc': 'Visualiza el prompt original y usa la IA para mejorarlo.',
    'originalPrompt': 'Prompt Original',
    'improving': 'Mejorando...',
    'improveWithAi': 'Mejorar con IA',
    'improvedPrompt': 'Prompt Mejorado',
    'generating': 'Generando...',
    'storyFor': 'Historia: {name}',
    'storyDesc': 'Genera o visualiza la historia de fondo de tu personaje.',
    'regenerateStory': 'Regenerar Historia',
    'generateStory': 'Generar Historia',
    'writingStory': 'Escribiendo una historia...',
    'translating': 'Traduciendo...',
    'allCharacters': 'Todos',
    'noCharactersInCollection': 'No hay Personajes en esta Colección',
    'noCharactersInCollectionDesc': 'Aún no has añadido personajes a la colección "{collection}".',
    'publishToFeed': 'Publicar "{name}" en el Feed',
    'publishToFeedDesc': 'Añade un título y descripción para tu publicación. Elige una imagen destacada.',
    'postTitle': 'Título de la Publicación',
    'postDescription': 'Descripción (Opcional)',
    'postDescriptionPlaceholder': 'Escribe algo sobre tu personaje...',
    'selectFeaturedImage': 'Selecciona la Imagen Destacada',
    
    // Generate Page
    'generateImages': 'Generar Imágenes',
    'generateImagesDesc': 'Usa tus personajes y prompts para generar nuevas imágenes.',
    'characterSelection': 'Selección de Personaje',
    'characterSelectionDesc': 'Elige uno de tus personajes guardados como base.',
    'characterSelectionPlaceholder': 'Selecciona un personaje...',
    'promptPlaceholder': 'Una bella ilustración de...',
    'negativePromptPlaceholder': '(peor calidad, baja calidad)...',
    'selectCharacterToViewImages': 'Selecciona un personaje para ver sus imágenes',
    'characterImagesDesc': 'Las imágenes generadas para este personaje aparecerán aquí.',

    // Edit Page
    'editCharacter': 'Editar Personaje',
    'editCharacterDesc': 'Actualiza los detalles de tu personaje.',
    'characterImages': 'Imágenes del Personaje',
    'addImage': 'Añadir Imagen',
    'saveChanges': 'Guardar Cambios',
    'characterNotFound': 'Personaje No Encontrado',
    'characterNotFoundDesc': 'El personaje que estás buscando no existe.',
    'backToGallery': 'Volver a la Galería',
    'collection': 'Colección',
    'collectionPlaceholder': 'Selecciona una colección...',

    // Profile Page
    'apiKeyManagement': 'Gestión de Clave de API',
    'googleApiKeyManagement': 'Clave de API de Google AI',
    'civitaiApiKeyManagement': 'Clave de API de Civitai',
    'civitaiApiKeyManagementDesc': 'Proporciona tu clave de API de Civitai para generar imágenes.',
    'civitaiApiKeyPlaceholder': 'Introduce tu clave de API de Civitai',
    'apiKeyManagementDesc': 'Proporciona tu propia clave de API de Google AI para usar las funciones generativas. Esta clave se almacena de forma segura en tu perfil de usuario.',
    'apiKeyPlaceholder': 'Introduce tu clave de API de Google AI',
    'saveKey': 'Guardar Clave',
    'deleteKey': 'Eliminar Clave',
    'existingDataPacks': 'Paquetes de Datos Existentes',
    'existingDataPacksDesc': 'Gestiona tus paquetes de datos personalizados.',
    'viewing': 'Viendo: {name}',
    'noDataPacks': 'Aún no se han importado paquetes de datos.',
    'collectionManagement': 'Gestión de Colecciones',
    'collectionManagementDesc': 'Visualiza y gestiona tus colecciones de personajes.',
    'noCollections': 'Aún no se han creado colecciones.',
    'createNewDataPack': 'Crear Nuevo Paquete de Datos',

    // Store Page
    'store': 'Tienda',
    'premium': 'Premium',
    'acquire': 'Adquirir',
    'acquired': 'Adquirido',
    'acquiring': 'Adquiriendo...',
    'proFeatureStoreDesc': 'Adquirir paquetes premium es una función Pro. Por favor, añade una clave de API en tu perfil para desbloquear la tienda.',
    'accessDenied': 'Acceso Denegado',
    'mustBeLoggedIn': 'Debes iniciar sesión para hacer eso.',
    'mustBeLoggedInStore': 'Debes iniciar sesión para ver la tienda.',
    'GothicFantasySet': 'Set de Fantasía Gótica',
    'GothicFantasySet_desc': 'Armaduras y estilos para caballeros oscuros y hechiceros.',
    'CyberpunkMaidensSet': 'Set de Doncellas Cyberpunk',
    'CyberpunkMaidensSet_desc': 'Atuendos para heroínas y hackers futuristas.',

    // Toasts
    'passwordsDoNotMatch': "Las contraseñas no coinciden.",
    'toastApiKeyMissing': 'Falta la clave de API de Google AI. Por favor, configúrala en tu perfil.',
    'toastCivitaiApiKeyMissing': 'Falta la clave de API de Civitai. Por favor, configura tu clave de API de Civitai en tu perfil.',
    'toastApiKeySaved': '¡Clave de API de Google AI Guardada!',
    'toastCivitaiApiKeySaved': '¡Clave de API de Civitai Guardada!',
    'toastApiKeySavedDesc': 'Tu clave ha sido guardada.',
    'toastApiKeyDeleted': '¡Clave de API de Google AI Eliminada!',
    'toastCivitaiApiKeyDeleted': '¡Clave de API de Civitai Eliminada!',
    'toastApiKeyDeletedDesc': 'Tu clave ha sido eliminada.',
    'toastPromptImproved': '¡Prompt mejorado!',
    'toastPromptImprovedDesc': 'La IA ha refinado tu prompt.',
    'toastPromptImproveError': 'No se pudo mejorar el prompt en este momento.',
    'toastNameCharacterError': 'Por favor, nombra a tu personaje antes de guardarlo.',
    'toastCopied': '¡Copiado al portapapeles!',
    'toastModeChanged': 'Modo cambiado a {mode}',
    'toastModeChangedDesc': 'Las opciones de personaje se han actualizado.',
    'errorLoading': 'No se pudieron cargar {entity}.',
    'toastDeleted': '¡Eliminado!',
    'toastDeletedDesc': 'El personaje fue eliminado.',
    'toastImageAdded': '¡Imagen añadida!',
    'toastFileReadError': 'No se pudo leer el archivo.',
    'toastCharacterUpdated': '¡Personaje Actualizado!',
    'toastCharacterUpdatedDesc': '"{name}" ha sido guardado.',
    'toastStoryError': 'No se pudo escribir una historia para este personaje.',
    'toastTranslateError': 'No se pudo traducir la historia.',
    'toastPackAcquiredSuccess': '¡Paquete "{name}" adquirido y añadido a tu colección!',
    'toastPackDeletedSuccess': 'El paquete de datos fue eliminado.',
    'toastCollectionRemoved': 'Colección Eliminada',
    'toastCollectionRemovedDesc': 'La colección "{name}" ha sido eliminada de todos los personajes.',
    'toastCharacterLoaded': '¡Personaje Cargado!',
    'toastCharacterLoadedDesc': 'Se ha cargado "{name}".',
    'toastCharacterSaved': '¡Personaje Guardado!',
    'toastCharacterSavedDesc': '"{name}" ha sido guardado.',
    'toastCharacterRandomized': '¡Personaje aleatorizado!',
    'toastPublishSuccess': '¡Publicado!',
    'toastPublishSuccessDesc': '"{name}" ahora está disponible en el feed de la comunidad.',
    'toastPublishError': 'El título y la imagen destacada son obligatorios para publicar.',
    'toastPublishFailed': 'La publicación falló. Por favor, inténtalo de nuevo.',
    'toastCharacterSelectionError': 'Por favor selecciona un personaje para generar una imagen.',
    'toastGenerationStarted': '¡Generación Iniciada!',
    'toastGenerationStartedDesc': 'Tu imagen está siendo creada. Vuelve a mirar aquí en un momento.',
    'toastImageDeleted': 'Imagen Eliminada',
    'toastImageDeletedDesc': 'La imagen ha sido eliminada de este personaje.',
  },
};

type Language = 'en' | 'es';
type I18nContextType = {
  currentLanguage: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, options?: Record<string, any>) => string;
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');
  const { userData, updateUserData } = useUserData();

  useEffect(() => {
    if (isFirebaseConfigured && userData?.language) {
      setCurrentLanguage(userData.language);
    }
  }, [userData?.language]);

  const setLanguage = (lang: Language) => {
    setCurrentLanguage(lang);
    if (isFirebaseConfigured && userData) {
        updateUserData({ language: lang });
    }
  };

  const t = (key: string, options?: Record<string, any>): string => {
    let translation = translations[currentLanguage][key as keyof typeof translations[Language]] || (options?._default) || translations['en'][key as keyof typeof translations['en']];
    if (options) {
      Object.keys(options).forEach(optionKey => {
        if (optionKey === '_default') return;
        translation = translation.replace(`{${optionKey}}`, String(options[optionKey]));
      });
    }
    return translation;
  };

  return (
    <I18nContext.Provider value={{ currentLanguage, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};