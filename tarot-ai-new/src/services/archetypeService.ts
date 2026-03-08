import { db } from '../lib/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';

export interface ArchetypeData {
  id: string;
  number: number;
  name: string;
  nameEn: string;
  image: string;
  keywords: string[];
  description: string;
  destinyTitle?: string;
  destinyDesc?: string;
  subconsciousDesc?: string;
  behaviorDesc?: string;
  soulDesc?: string;
  // Legacy fields
  subconscious?: string;
  behavior?: string;
  soul?: string;
}

let cachedArchetypes: ArchetypeData[] | null = null;

export async function getArchetypes(): Promise<ArchetypeData[]> {
  if (cachedArchetypes) return cachedArchetypes;
  
  // 嘗試從 localStorage 讀取快取
  const localCache = localStorage.getItem('ant_archetypes_cache_v3');
  if (localCache) {
    try {
      cachedArchetypes = JSON.parse(localCache);
      console.log('🦁 小獅子：已從本地記憶找到最新的深度解讀！(v3)');
      return cachedArchetypes!;
    } catch (e) {
      localStorage.removeItem('ant_archetypes_cache_v3');
    }
  }

  try {
    const snap = await getDocs(collection(db, 'archetypes'));
    cachedArchetypes = snap.docs.map(d => ({ id: d.id, ...d.data() } as ArchetypeData));
    cachedArchetypes.sort((a, b) => a.number - b.number);
    
    // 存入快取
    localStorage.setItem('ant_archetypes_cache_v3', JSON.stringify(cachedArchetypes));
    return cachedArchetypes;
  } catch (e) {
    console.warn('Firestore 讀取失敗，使用本地備援', e);
    return [];
  }
}

export async function getArchetype(number: number): Promise<ArchetypeData | null> {
  try {
    const docSnap = await getDoc(doc(db, 'archetypes', String(number)));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as ArchetypeData;
    }
    return null;
  } catch {
    return null;
  }
}
