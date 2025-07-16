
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
    'export': 'Export',
    'language': 'Language',
    'translate': 'Translate',
    'preview': 'Preview',
    'details': 'Details',
    'story': 'Story',
    'prompt': 'Prompt',
    'editImagePrompt': 'Edit with AI',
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
    'public': 'public',
    'private': 'private',
    'makePublic': 'Share to Community Feed',
    'makePrivate': 'Remove from Community Feed',
    'loading': 'Loading',
    'areYouSure': 'Are you sure?',
    'areYouSureDesc': 'This will permanently delete the character "{name}". This action cannot be undone.',
    'proFeature': 'Pro Feature',
    'proFeatureDesc': 'This is a Pro feature. Please provide an API Key in your profile to unlock.',
    
    // Toggle Language
    'toggleLanguage': 'Change language',

    // Main Page / Feed
    'welcomeTitle': 'Welcome to Character Engine!',
    'welcomeDescription': 'This application allows character creation and can generate content that is not suitable for all audiences (NSFW).<br /><br />Please choose your experience mode. This preference will be saved to your account.',
    'nsfwMode': 'Unfiltered Mode (NSFW)',
    'sfwMode': 'Safe Mode (SFW)',
    'appSubtitle': 'Your creative suite for character design and storytelling.',
    'createCharacter': 'Create Character',
    'createCharacterDescription': 'Design a new character from scratch with a wide range of options and custom data packs.',
    'characterGallery': 'Character Gallery',
    'characterGalleryDescription': 'View, manage, and generate stories for your saved characters.',
    'profileDescription': 'Manage your account, data packs, and API keys.',
    'communityFeed': 'Community Feed',
    'noPublicCharacters': 'No Public Characters Found',
    'noPublicCharactersDesc': 'Be the first to share a character with the community!',
    'backToFeed': 'Back to Feed',

    // Creator Page
    'newCharacter': 'New Character',
    'stepAppearance': 'Appearance',
    'stepOutfit': 'Outfit',
    'stepExtras': 'Extras',
    'stepSave': 'Save Character',
    'characterName': 'Character Name',
    'characterNamePlaceholder': 'My Awesome Character',
    'imageSeed': 'Image Seed (Optional)',
    'imageSeedPlaceholder': 'Enter the image seed...',
    'characterImage': 'Character Image',
    'noImage': 'No Image Uploaded',
    'uploadImage': 'Upload Image',
    'promptPreview': 'Prompt Preview',
    'improve': 'Improve',
    'loadCharacter': 'Load Character',
    'loadCharacterDesc': 'Load a previously saved character to continue editing.',
    'noCharactersSaved': 'No characters saved yet.',
    'saveCharacter': 'Save Character',
    'confirmSave': 'Confirm Save',
    'confirmSaveDesc': 'Are you sure you want to save "{name}"?',
    'saveAndExit': 'Save and Exit',
    'toggleContentMode': 'Switch to {mode} mode',

    // Gallery Page
    'noStory': 'No story generated yet.',
    'noCharactersFound': 'No Characters Found',
    'noCharactersFoundDesc': 'You haven\'t saved any characters yet.',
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
    'exportCharacter': 'Export: {name}',
    'exportCharacterDesc': 'Copy this string to share or back up your character.',
    'copyToClipboard': 'Copy to Clipboard',
    'importCharacter': 'Import Character',
    'importCharacterDesc': 'Paste the character export string below.',
    'importCharacterPlaceholder': 'Paste character string here...',
    'storyPlaceholder': 'Write a story for your character here...',
    'allCharacters': 'All',
    'noCharactersInCollection': 'No Characters in this Collection',
    'noCharactersInCollectionDesc': 'You have not added any characters to the "{collection}" collection yet.',


    // Edit Page
    'editCharacter': 'Edit Character',
    'editCharacterDesc': 'Update the details for your character.',
    'characterImages': 'Character Images',
    'noImagesAdded': 'No Images Added',
    'addImage': 'Add Image',
    'saveChanges': 'Save Changes',
    'characterNotFound': 'Character Not Found',
    'characterNotFoundDesc': 'The character you are looking for does not exist.',
    'backToGallery': 'Back to Gallery',
    'collection': 'Collection',
    'collectionPlaceholder': 'e.g., "Cyberpunk Heroes", "Fantasy Villains"',

    // Profile Page
    'apiKeyManagement': 'API Key Management',
    'apiKeyManagementDesc': 'Provide your own Google AI API key to use the generative features. This key is stored securely in your user profile.',
    'apiKeyManagementDescLocal': 'Provide your own Google AI API key to use the generative features. This key is stored locally in your browser.',
    'apiKeyPlaceholder': 'Enter your Google AI API key',
    'saveKey': 'Save Key',
    'deleteKey': 'Delete Key',
    'existingDataPacks': 'Existing Data Packs',
    'existingDataPacksDesc': 'Manage your custom data packs. In local mode, these are stored in your browser.',
    'viewing': 'Viewing: {name}',
    'noDataPacks': 'No data packs imported yet.',
    'createNewDataPack': 'Create New Data Pack',
    'createNewDataPackDesc': 'Import a file, paste content, and use the AI formatter to structure it correctly.',
    'importFromFile': 'Import from File',
    'packNamePlaceholder': 'Enter pack name...',
    'packContentPlaceholder': 'Paste or type content here, then click Format...',
    'format': 'Format',
    'saveNewDataPack': 'Save New Data Pack',
    
    // Toasts
    'passwordsDoNotMatch': "Passwords do not match.",
    'toastApiKeyMissing': 'API Key Missing. Please set your Google AI API key in your profile.',
    'toastApiKeySaved': 'API Key Saved!',
    'toastApiKeySavedDesc': 'Your key has been saved.',
    'toastApiKeyDeleted': 'API Key Deleted!',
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
    'toastImportSuccess': 'Import Successful!',
    'toastImportSuccessDesc': 'Character "{name}" has been added.',
    'toastImportFailed': 'Import Failed',
    'toastImportFailedDesc': 'The provided string is not a valid character.',
    'toastImportErrorEmpty': 'Import string cannot be empty.',
    'toastImageAdded': 'Image Added!',
    'toastFileReadError': 'Failed to read the file.',
    'toastCharacterUpdated': 'Character Updated!',
    'toastCharacterUpdatedDesc': '"{name}" has been saved.',
    'toastStoryError': 'Could not write a story for this character.',
    'toastTranslateError': 'Could not translate the story.',
    'toastFileLoaded': 'File Loaded!',
    'toastFileLoadedDesc': 'Content loaded. Name your pack and save it.',
    'toastPackNameContentError': 'Pack name and content cannot be empty.',
    'toastPackExistsError': 'A data pack with this name already exists.',
    'toastPackSavedSuccess': 'Data pack "{name}" was saved.',
    'toastPackDeletedSuccess': 'Data pack was deleted.',
    'toastNothingToFormat': 'Nothing to format',
    'toastNothingToFormatDesc': 'Please paste or import some content first.',
    'toastContentFormatted': 'Content Formatted!',
    'toastContentFormattedDesc': 'The AI has structured the content as YAML.',
    'toastFormatError': 'Could not format the content at this time.',
    'toastCharacterLoaded': 'Character Loaded!',
    'toastCharacterLoadedDesc': 'Loaded "{name}".',
    'toastImageUploaded': 'Image uploaded!',
    'toastCharacterSaved': 'Character Saved!',
    'toastCharacterSavedDesc': '"{name}" has been saved.',
    'toastCharacterRandomized': 'Character randomized!',
    'toastPublicStatusChanged': 'Visibility Changed',
    'toastPublicStatusChangedDesc': '"{name}" is now {status}.'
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
    'export': 'Exportar',
    'language': 'Idioma',
    'translate': 'Traducir',
    'preview': 'Previsualización',
    'details': 'Detalles',
    'story': 'Historia',
    'prompt': 'Prompt',
    'editImagePrompt': 'Editar con IA',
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
    'public': 'público',
    'private': 'privado',
    'makePublic': 'Compartir en el Feed de la Comunidad',
    'makePrivate': 'Quitar del Feed de la Comunidad',
    'loading': 'Cargando',
    'areYouSure': '¿Estás seguro?',
    'areYouSureDesc': 'Esto eliminará permanentemente el personaje "{name}". Esta acción no se puede deshacer.',
    'proFeature': 'Función Pro',
    'proFeatureDesc': 'Esta es una función Pro. Por favor, proporciona una clave de API en tu perfil para desbloquear.',

    // Toggle Language
    'toggleLanguage': 'Cambiar idioma',

    // Main Page / Feed
    'welcomeTitle': '¡Bienvenido a Character Engine!',
    'welcomeDescription': 'Esta aplicación permite la creación de personajes y puede generar contenido que no es apto para todo público (NSFW).<br /><br />Por favor, elige tu modo de experiencia. Esta preferencia se guardará en tu cuenta.',
    'nsfwMode': 'Modo Sin Filtro (NSFW)',
    'sfwMode': 'Modo Seguro (SFW)',
    'appSubtitle': 'Tu suite creativa para diseño de personajes y narración.',
    'createCharacter': 'Crear Personaje',
    'createCharacterDescription': 'Diseña un nuevo personaje desde cero con una amplia gama de opciones y paquetes de datos personalizados.',
    'characterGallery': 'Galería de Personajes',
    'characterGalleryDescription': 'Visualiza, gestiona y genera historias para tus personajes guardados.',
    'profileDescription': 'Gestiona tu cuenta, paquetes de datos y claves de API.',
    'communityFeed': 'Feed de la Comunidad',
    'noPublicCharacters': 'No se Encontraron Personajes Públicos',
    'noPublicCharactersDesc': '¡Sé el primero en compartir un personaje con la comunidad!',
    'backToFeed': 'Volver al Feed',

    // Creator Page
    'newCharacter': 'Nuevo Personaje',
    'stepAppearance': 'Apariencia',
    'stepOutfit': 'Atuendo',
    'stepExtras': 'Extras',
    'stepSave': 'Guardar Personaje',
    'characterName': 'Nombre del Personaje',
    'characterNamePlaceholder': 'Mi Personaje Increíble',
    'imageSeed': 'Seed de Imagen (Opcional)',
    'imageSeedPlaceholder': 'Introduce el seed de la imagen...',
    'characterImage': 'Imagen del Personaje',
    'noImage': 'No se ha subido imagen',
    'uploadImage': 'Subir Imagen',
    'promptPreview': 'Vista Previa del Prompt',
    'improve': 'Mejorar',
    'loadCharacter': 'Cargar Personaje',
    'loadCharacterDesc': 'Carga un personaje guardado previamente para continuar editando.',
    'noCharactersSaved': 'Aún no hay personajes guardados.',
    'saveCharacter': 'Guardar Personaje',
    'confirmSave': 'Confirmar Guardado',
    'confirmSaveDesc': '¿Estás seguro de que quieres guardar "{name}"?',
    'saveAndExit': 'Guardar y Salir',
    'toggleContentMode': 'Cambiar a modo {mode}',

    // Gallery Page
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
    'exportCharacter': 'Exportar: {name}',
    'exportCharacterDesc': 'Copia esta cadena para compartir o hacer una copia de seguridad de tu personaje.',
    'copyToClipboard': 'Copiar al Portapapeles',
    'importCharacter': 'Importar Personaje',
    'importCharacterDesc': 'Pega la cadena de exportación del personaje a continuación.',
    'importCharacterPlaceholder': 'Pega la cadena del personaje aquí...',
    'storyPlaceholder': 'Escribe una historia para tu personaje aquí...',
    'allCharacters': 'Todos',
    'noCharactersInCollection': 'No hay Personajes en esta Colección',
    'noCharactersInCollectionDesc': 'Aún no has añadido personajes a la colección "{collection}".',

    // Edit Page
    'editCharacter': 'Editar Personaje',
    'editCharacterDesc': 'Actualiza los detalles de tu personaje.',
    'characterImages': 'Imágenes del Personaje',
    'noImagesAdded': 'No se han añadido imágenes',
    'addImage': 'Añadir Imagen',
    'saveChanges': 'Guardar Cambios',
    'characterNotFound': 'Personaje No Encontrado',
    'characterNotFoundDesc': 'El personaje que estás buscando no existe.',
    'backToGallery': 'Volver a la Galería',
    'collection': 'Colección',
    'collectionPlaceholder': 'Ej: "Héroes Cyberpunk", "Villanos de Fantasía"',

    // Profile Page
    'apiKeyManagement': 'Gestión de Clave de API',
    'apiKeyManagementDesc': 'Proporciona tu propia clave de API de Google AI para usar las funciones generativas. Esta clave se almacena de forma segura en tu perfil de usuario.',
    'apiKeyManagementDescLocal': 'Proporciona tu propia clave de API de Google AI para usar las funciones generativas. Esta clave se almacena localmente en tu navegador.',
    'apiKeyPlaceholder': 'Introduce tu clave de API de Google AI',
    'saveKey': 'Guardar Clave',
    'deleteKey': 'Eliminar Clave',
    'existingDataPacks': 'Paquetes de Datos Existentes',
    'existingDataPacksDesc': 'Gestiona tus paquetes de datos personalizados. En modo local, estos se almacenan en tu navegador.',
    'viewing': 'Viendo: {name}',
    'noDataPacks': 'Aún no se han importado paquetes de datos.',
    'createNewDataPack': 'Crear Nuevo Paquete de Datos',
    'createNewDataPackDesc': 'Importa un archivo, pega contenido y usa el formateador de IA para estructurarlo correctamente.',
    'importFromFile': 'Importar desde Archivo',
    'packNamePlaceholder': 'Introduce el nombre del paquete...',
    'packContentPlaceholder': 'Pega o escribe el contenido aquí, luego haz clic en Formatear...',
    'format': 'Formatear',
    'saveNewDataPack': 'Guardar Nuevo Paquete de Datos',

    // Toasts
    'passwordsDoNotMatch': "Las contraseñas no coinciden.",
    'toastApiKeyMissing': 'Falta la Clave de API. Por favor, configura tu clave de API de Google AI en tu perfil.',
    'toastApiKeySaved': '¡Clave de API Guardada!',
    'toastApiKeySavedDesc': 'Tu clave ha sido guardada.',
    'toastApiKeyDeleted': '¡Clave de API Eliminada!',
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
    'toastImportSuccess': '¡Importación Exitosa!',
    'toastImportSuccessDesc': 'El personaje "{name}" ha sido añadido.',
    'toastImportFailed': 'Importación Fallida',
    'toastImportFailedDesc': 'La cadena proporcionada no es un personaje válido.',
    'toastImportErrorEmpty': 'La cadena de importación no puede estar vacía.',
    'toastImageAdded': '¡Imagen añadida!',
    'toastFileReadError': 'No se pudo leer el archivo.',
    'toastCharacterUpdated': '¡Personaje Actualizado!',
    'toastCharacterUpdatedDesc': '"{name}" ha sido guardado.',
    'toastStoryError': 'No se pudo escribir una historia para este personaje.',
    'toastTranslateError': 'No se pudo traducir la historia.',
    'toastFileLoaded': '¡Archivo Cargado!',
    'toastFileLoadedDesc': 'Contenido cargado. Nombra tu paquete y guárdalo.',
    'toastPackNameContentError': 'El nombre y el contenido del paquete no pueden estar vacíos.',
    'toastPackExistsError': 'Ya existe un paquete de datos con este nombre.',
    'toastPackSavedSuccess': 'El paquete de datos "{name}" fue guardado.',
    'toastPackDeletedSuccess': 'El paquete de datos fue eliminado.',
    'toastNothingToFormat': 'Nada que formatear',
    'toastNothingToFormatDesc': 'Por favor, pega o importa algún contenido primero.',
    'toastContentFormatted': '¡Contenido Formateado!',
    'toastContentFormattedDesc': 'La IA ha estructurado el contenido como YAML.',
    'toastFormatError': 'No se pudo formatear el contenido en este momento.',
    'toastCharacterLoaded': '¡Personaje Cargado!',
    'toastCharacterLoadedDesc': 'Se ha cargado "{name}".',
    'toastImageUploaded': '¡Imagen subida!',
    'toastCharacterSaved': '¡Personaje Guardado!',
    'toastCharacterSavedDesc': '"{name}" ha sido guardado.',
    'toastCharacterRandomized': '¡Personaje aleatorizado!',
    'toastPublicStatusChanged': 'Visibilidad Cambiada',
    'toastPublicStatusChangedDesc': '"{name}" ahora es {status}.'
  },
};

type Language = 'en' | 'es';
type I18nContextType = {
  currentLanguage: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, options?: Record<string, string | number>) => string;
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

  const t = (key: string, options?: Record<string, string | number>): string => {
    let translation = translations[currentLanguage][key as keyof typeof translations[Language]] || translations['en'][key as keyof typeof translations['en']];
    if (options) {
      Object.keys(options).forEach(optionKey => {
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
