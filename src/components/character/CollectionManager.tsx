
'use client';

import { useState, useMemo } from 'react';
import { useCharacterPresets } from '@/hooks/useCharacterPresets';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';

interface CollectionManagerProps {
    currentCollection: string;
    onCollectionChange: (collection: string) => void;
    t: (key: string, options?: any) => string;
}

const CREATE_NEW_VALUE = '__CREATE_NEW__';
const NONE_VALUE = '__NONE__'; // Use a special non-empty value for "None"

export function CollectionManager({ currentCollection, onCollectionChange, t }: CollectionManagerProps) {
    const { presets } = useCharacterPresets();
    const [isCreating, setIsCreating] = useState(false);
    const [newCollectionName, setNewCollectionName] = useState('');

    const existingCollections = useMemo(() => {
        const colls = new Set(presets.map(p => p.collection).filter(Boolean) as string[]);
        return Array.from(colls);
    }, [presets]);

    const handleSelectChange = (value: string) => {
        if (value === CREATE_NEW_VALUE) {
            setIsCreating(true);
            onCollectionChange(''); // Clear current collection while creating new
        } else if (value === NONE_VALUE) {
            setIsCreating(false);
            onCollectionChange(''); // Treat NONE_VALUE as an empty string for the logic
        } else {
            setIsCreating(false);
            onCollectionChange(value);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNewCollectionName(e.target.value);
        onCollectionChange(e.target.value);
    };

    if (isCreating) {
        return (
            <Input
                value={newCollectionName}
                onChange={handleInputChange}
                placeholder={t('newCollectionPlaceholder', { _default: 'Enter new collection name...' })}
                autoFocus
            />
        );
    }
    
    // If currentCollection is an empty string, map it to NONE_VALUE for the Select component
    const selectValue = currentCollection === '' ? NONE_VALUE : currentCollection;

    return (
        <Select value={selectValue} onValueChange={handleSelectChange}>
            <SelectTrigger className="!text-sm">
                <SelectValue placeholder={t('collectionPlaceholder', { _default: 'Select a collection...' })} />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={NONE_VALUE} className="!text-xs">{t('none')}</SelectItem>
                {existingCollections.map(coll => (
                    <SelectItem key={coll} value={coll} className="!text-xs">{coll}</SelectItem>
                ))}
                <SelectItem value={CREATE_NEW_VALUE} className="!text-xs text-primary">
                    {t('createCollection', { _default: '+ Create New Collection' })}
                </SelectItem>
            </SelectContent>
        </Select>
    );
}
