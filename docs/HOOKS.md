# Custom Hooks Documentation

This document provides comprehensive documentation for all custom React hooks in the Character Engine application.

## Table of Contents

- [Authentication Hooks](#authentication-hooks)
- [Data Management Hooks](#data-management-hooks)
- [UI State Hooks](#ui-state-hooks)
- [Utility Hooks](#utility-hooks)
- [Character Creation Hooks](#character-creation-hooks)
- [Usage Guidelines](#usage-guidelines)

## Authentication Hooks

### useAuth

Provides authentication state and methods from Firebase Auth context.

**Import:**
```typescript
import { useAuth } from '@/lib/firebase';
```

**Return Value:**
```typescript
interface AuthContextType {
  user: User | null;           // Current authenticated user
  loading: boolean;            // Authentication loading state
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}
```

**Example Usage:**
```tsx
import { useAuth } from '@/lib/firebase';

function AuthComponent() {
  const { user, loading, signInWithGoogle, signOut } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return (
      <button onClick={signInWithGoogle}>
        Sign In with Google
      </button>
    );
  }

  return (
    <div>
      <p>Welcome, {user.displayName}!</p>
      <button onClick={signOut}>Sign Out</button>
    </div>
  );
}
```

## Data Management Hooks

### useUserData

Manages user profile data and preferences.

**Import:**
```typescript
import { useUserData } from '@/hooks/useUserData';
```

**Return Value:**
```typescript
interface UseUserDataReturn {
  userData: UserData | null;   // User profile data
  loading: boolean;            // Loading state
  error: string | null;        // Error message if any
  updateUserData: (updates: Partial<UserData>) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

interface UserData {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  contentMode: 'sfw' | 'nsfw';
  apiKey?: string;
  credits?: number;
  isPro?: boolean;
}
```

**Example Usage:**
```tsx
import { useUserData } from '@/hooks/useUserData';

function UserProfile() {
  const { userData, loading, updateUserData } = useUserData();

  const handleContentModeChange = async (mode: 'sfw' | 'nsfw') => {
    await updateUserData({ contentMode: mode });
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>{userData?.displayName}</h2>
      <p>Content Mode: {userData?.contentMode}</p>
      <button onClick={() => handleContentModeChange('nsfw')}>
        Enable NSFW
      </button>
    </div>
  );
}
```

### useCharacterPresets

Manages character presets for the current user.

**Import:**
```typescript
import { useCharacterPresets } from '@/hooks/useCharacterPresets';
```

**Return Value:**
```typescript
interface UseCharacterPresetsReturn {
  presets: Preset[];           // Array of user's presets
  loading: boolean;            // Loading state
  error: string | null;        // Error message if any
  addPreset: (preset: Omit<Preset, 'id' | 'userId'>) => Promise<any>;
  updatePreset: (preset: Preset) => Promise<any>;
  deletePreset: (presetId: string) => Promise<void>;
  refreshPresets: () => Promise<void>;
}
```

**Example Usage:**
```tsx
import { useCharacterPresets } from '@/hooks/useCharacterPresets';

function PresetManager() {
  const { presets, loading, addPreset, deletePreset } = useCharacterPresets();

  const createNewPreset = async () => {
    await addPreset({
      name: "My New Character",
      baseConfig: { Gender: "Female" },
      images: [],
      story: "A brave adventurer..."
    });
  };

  if (loading) return <div>Loading presets...</div>;

  return (
    <div>
      <button onClick={createNewPreset}>Create Preset</button>
      {presets.map((preset) => (
        <div key={preset.id}>
          <h3>{preset.name}</h3>
          <button onClick={() => deletePreset(preset.id!)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
```

### useDataPacks

Manages data packs (character option collections).

**Import:**
```typescript
import { useDataPacks } from '@/hooks/useDataPacks';
```

**Return Value:**
```typescript
interface UseDataPacksReturn {
  dataPacks: DataPack[];       // Available data packs
  loading: boolean;            // Loading state
  error: string | null;        // Error message if any
  addDataPack: (pack: Omit<DataPack, 'id' | 'userId'>) => Promise<any>;
  updateDataPack: (pack: DataPack) => Promise<any>;
  deleteDataPack: (packId: string) => Promise<void>;
}
```

**Example Usage:**
```tsx
import { useDataPacks } from '@/hooks/useDataPacks';

function DataPackManager() {
  const { dataPacks, loading, addDataPack } = useDataPacks();

  const createDataPack = async () => {
    await addDataPack({
      name: "Fantasy Characters",
      yamlContent: "categories:\n  hair:\n    - blonde\n    - brunette",
      type: "free"
    });
  };

  return (
    <div>
      <button onClick={createDataPack}>Create Data Pack</button>
      {dataPacks.map((pack) => (
        <div key={pack.id}>
          <h3>{pack.name}</h3>
          <span>{pack.type}</span>
        </div>
      ))}
    </div>
  );
}
```

## UI State Hooks

### useToast

Provides toast notification functionality.

**Import:**
```typescript
import { useToast } from '@/hooks/use-toast';
```

**Return Value:**
```typescript
interface UseToastReturn {
  toast: (props: ToastProps) => void;
  dismiss: (toastId?: string) => void;
  toasts: Toast[];
}

interface ToastProps {
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive';
  duration?: number;
  action?: React.ReactNode;
}
```

**Example Usage:**
```tsx
import { useToast } from '@/hooks/use-toast';

function NotificationExample() {
  const { toast } = useToast();

  const showSuccess = () => {
    toast({
      title: "Success!",
      description: "Your character has been saved.",
      duration: 3000
    });
  };

  const showError = () => {
    toast({
      title: "Error",
      description: "Something went wrong.",
      variant: "destructive"
    });
  };

  return (
    <div>
      <button onClick={showSuccess}>Show Success</button>
      <button onClick={showError}>Show Error</button>
    </div>
  );
}
```

### useMobile

Detects if the current viewport is mobile-sized.

**Import:**
```typescript
import { useMobile } from '@/hooks/use-mobile';
```

**Return Value:**
```typescript
boolean // true if viewport is mobile-sized
```

**Example Usage:**
```tsx
import { useMobile } from '@/hooks/use-mobile';

function ResponsiveComponent() {
  const isMobile = useMobile();

  return (
    <div className={isMobile ? 'mobile-layout' : 'desktop-layout'}>
      {isMobile ? 'Mobile View' : 'Desktop View'}
    </div>
  );
}
```

## Utility Hooks

### useApiKey

Manages user's API key for external services.

**Import:**
```typescript
import { useApiKey } from '@/hooks/useApiKey';
```

**Return Value:**
```typescript
interface UseApiKeyReturn {
  apiKey: string | null;       // Current API key
  loading: boolean;            // Loading state
  setApiKey: (key: string) => Promise<void>;
  clearApiKey: () => Promise<void>;
  hasApiKey: boolean;          // Whether user has an API key set
}
```

**Example Usage:**
```tsx
import { useApiKey } from '@/hooks/useApiKey';

function ApiKeyManager() {
  const { apiKey, hasApiKey, setApiKey, clearApiKey } = useApiKey();
  const [newKey, setNewKey] = useState('');

  const handleSaveKey = async () => {
    await setApiKey(newKey);
    setNewKey('');
  };

  return (
    <div>
      {hasApiKey ? (
        <div>
          <p>API Key is set</p>
          <button onClick={clearApiKey}>Clear Key</button>
        </div>
      ) : (
        <div>
          <input
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            placeholder="Enter API key"
          />
          <button onClick={handleSaveKey}>Save Key</button>
        </div>
      )}
    </div>
  );
}
```

### useProStatus

Checks user's Pro subscription status.

**Import:**
```typescript
import { useProStatus } from '@/hooks/useProStatus';
```

**Return Value:**
```typescript
interface UseProStatusReturn {
  isPro: boolean;              // Whether user has Pro subscription
  loading: boolean;            // Loading state
  checkProStatus: () => Promise<void>;
}
```

**Example Usage:**
```tsx
import { useProStatus } from '@/hooks/useProStatus';

function ProFeature() {
  const { isPro, loading } = useProStatus();

  if (loading) return <div>Checking subscription...</div>;

  if (!isPro) {
    return (
      <div>
        <p>This is a Pro feature</p>
        <button>Upgrade to Pro</button>
      </div>
    );
  }

  return <div>Pro feature content</div>;
}
```

### usePngMetadata

Extracts and manages PNG metadata from images.

**Import:**
```typescript
import { usePngMetadata } from '@/hooks/usePngMetadata';
```

**Return Value:**
```typescript
interface UsePngMetadataReturn {
  extractMetadata: (file: File) => Promise<PngMetadata | null>;
  loading: boolean;
  error: string | null;
}

interface PngMetadata {
  prompt?: string;
  negativePrompt?: string;
  seed?: string;
  cfgScale?: number;
  steps?: number;
  model?: string;
  [key: string]: any;
}
```

**Example Usage:**
```tsx
import { usePngMetadata } from '@/hooks/usePngMetadata';

function ImageUpload() {
  const { extractMetadata, loading } = usePngMetadata();
  const [metadata, setMetadata] = useState(null);

  const handleFileUpload = async (file: File) => {
    const meta = await extractMetadata(file);
    setMetadata(meta);
  };

  return (
    <div>
      <input
        type="file"
        accept="image/png"
        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
      />
      {loading && <p>Extracting metadata...</p>}
      {metadata && (
        <div>
          <p>Prompt: {metadata.prompt}</p>
          <p>Steps: {metadata.steps}</p>
        </div>
      )}
    </div>
  );
}
```

## Character Creation Hooks

### useCharacterCreator

The main hook for character creation functionality.

**Import:**
```typescript
import { useCharacterCreator } from '@/hooks/useCharacterCreator';
```

**Parameters:**
```typescript
interface UseCharacterCreatorProps {
  sfwOptions: GenderCharacterOptions;    // SFW character options
  nsfwOptions: GenderCharacterOptions;   // NSFW character options
  t: (key: string, options?: any) => string; // Translation function
  presets: Preset[];                     // User's presets
  addPreset: (preset: Omit<Preset, 'id' | 'userId'>) => Promise<any>;
  updatePreset: (preset: Preset) => Promise<any>;
  dataPacks: DataPack[];                 // Available data packs
}
```

**Return Value:**
```typescript
interface UseCharacterCreatorReturn {
  // Configuration state
  config: CharacterConfiguration;
  setConfig: (config: CharacterConfiguration) => void;
  updateConfig: (category: string, value: string | string[]) => void;
  
  // Character options
  characterOptions: CharacterOptions;
  availableCategories: string[];
  
  // Image generation
  characterImage: CharacterImage | undefined;
  setCharacterImage: (image: CharacterImage | undefined) => void;
  generatePrompt: () => string;
  
  // Preset management
  presetName: string;
  setPresetName: (name: string) => void;
  savePreset: () => Promise<void>;
  loadPreset: (preset: Preset) => void;
  
  // UI state
  seed: string;
  setSeed: (seed: string) => void;
  collection: string;
  setCollection: (collection: string) => void;
  
  // Utility functions
  resetToDefaults: () => void;
  isCategoryMultiSelect: (category: string) => boolean;
  contentMode: 'sfw' | 'nsfw';
}
```

**Example Usage:**
```tsx
import { useCharacterCreator } from '@/hooks/useCharacterCreator';

function CharacterCreator({ sfwOptions, nsfwOptions, presets, addPreset, updatePreset, dataPacks }) {
  const {
    config,
    updateConfig,
    characterOptions,
    availableCategories,
    generatePrompt,
    savePreset,
    presetName,
    setPresetName
  } = useCharacterCreator({
    sfwOptions,
    nsfwOptions,
    t: (key) => key, // Simple translation function
    presets,
    addPreset,
    updatePreset,
    dataPacks
  });

  return (
    <div>
      <h2>Character Creator</h2>
      
      {/* Category selection */}
      {availableCategories.map((category) => (
        <div key={category}>
          <label>{category}</label>
          <select
            value={config[category] || ''}
            onChange={(e) => updateConfig(category, e.target.value)}
          >
            <option value="">Select {category}</option>
            {characterOptions[category]?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      ))}
      
      {/* Generated prompt */}
      <div>
        <h3>Generated Prompt:</h3>
        <p>{generatePrompt()}</p>
      </div>
      
      {/* Save preset */}
      <div>
        <input
          value={presetName}
          onChange={(e) => setPresetName(e.target.value)}
          placeholder="Preset name"
        />
        <button onClick={savePreset}>Save Preset</button>
      </div>
    </div>
  );
}
```

## Usage Guidelines

### Hook Dependencies

Many hooks depend on authentication context, so ensure your app is wrapped with the Firebase AuthProvider:

```tsx
import { AuthProvider } from '@/lib/firebase';

function App() {
  return (
    <AuthProvider>
      {/* Your app components */}
    </AuthProvider>
  );
}
```

### Error Handling

Most hooks provide error states. Always handle these appropriately:

```tsx
function MyComponent() {
  const { data, loading, error } = useUserData();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return <div>{/* Your component content */}</div>;
}
```

### Performance Considerations

- Use React.memo() for components that use frequently updating hooks
- Debounce user input when using hooks that trigger API calls
- Consider using React.useMemo() for expensive computations

```tsx
import { useMemo } from 'react';
import { useCharacterCreator } from '@/hooks/useCharacterCreator';

const CharacterCreator = React.memo(function CharacterCreator(props) {
  const creator = useCharacterCreator(props);
  
  const expensiveComputation = useMemo(() => {
    return creator.generatePrompt();
  }, [creator.config]);

  return <div>{/* Component content */}</div>;
});
```

### Custom Hook Patterns

When creating custom hooks, follow these patterns:

```typescript
// Custom hook template
export function useCustomHook(initialValue: string) {
  const [state, setState] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performAction = useCallback(async (data: any) => {
    setLoading(true);
    setError(null);
    
    try {
      // Perform async operation
      const result = await apiCall(data);
      setState(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    state,
    loading,
    error,
    performAction
  };
}
```

### Testing Hooks

Use React Testing Library's `renderHook` for testing custom hooks:

```typescript
import { renderHook, act } from '@testing-library/react';
import { useUserData } from '@/hooks/useUserData';

test('should update user data', async () => {
  const { result } = renderHook(() => useUserData());

  await act(async () => {
    await result.current.updateUserData({ displayName: 'New Name' });
  });

  expect(result.current.userData?.displayName).toBe('New Name');
});
```

This hooks documentation provides comprehensive information about all custom hooks in the Character Engine application. For more examples and advanced usage patterns, see the [Examples Documentation](./EXAMPLES.md).