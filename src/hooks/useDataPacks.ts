
import { useMemo } from 'react';
import type { DataPack } from '@/lib/types';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, addDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { useAuth, firestore } from '@/lib/firebase.tsx';

const DATAPACKS_COLLECTION = 'datapacks';

export function useDataPacks() {
    const { user, loading: authLoading } = useAuth();
    
    const dataPacksQuery = useMemo(() => {
        if (!user) return undefined;
        return query(collection(firestore, DATAPACKS_COLLECTION), where('userId', '==', user.uid));
    }, [user]);

    const [value, collectionLoading, error] = useCollection(dataPacksQuery, {
        snapshotListenOptions: { includeMetadataChanges: true },
    });
    
    const dataPacks = useMemo(() => {
        if (!value) return [];
        return value.docs.map(doc => ({ id: doc.id, ...doc.data() } as DataPack));
    }, [value]);
    
    const addDataPack = async (newPack: Omit<DataPack, 'id' | 'userId'>) => {
        if (!user) throw new Error("User not authenticated");
        return addDoc(collection(firestore, DATAPACKS_COLLECTION), {
            ...newPack,
            userId: user.uid,
        });
    };

    const deleteDataPack = async (id: string) => {
        if (!user) throw new Error("User not authenticated");
        const docRef = doc(firestore, DATAPACKS_COLLECTION, id);
        return deleteDoc(docRef);
    };

    const loading = authLoading || (!!user && collectionLoading);

    return {
        dataPacks,
        loading,
        error,
        addDataPack,
        deleteDataPack,
    };
}
