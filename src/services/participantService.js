import {
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  where
} from 'firebase/firestore';
import { db } from '../firebase';

export const getParticipations = async (yarismaId) => {
  try {
    const q = query(collection(db, 'yarisma_katilim'), where('yarisma_id', '==', yarismaId));
    const querySnapshot = await getDocs(q);
    
    const participations = [];
    
    for (const docSnap of querySnapshot.docs) {
      const participationData = { id: docSnap.id, ...docSnap.data() };
      
      if (participationData.kullanici_id) {
        const userDoc = await getDoc(doc(db, 'kullanici', participationData.kullanici_id));
        if (userDoc.exists()) {
          participationData.kullanici = { id: userDoc.id, ...userDoc.data() };
        }
      }
      
      participations.push(participationData);
    }
    
    return participations;
  } catch (error) {
    console.error('Katılım getirme hatası:', error);
    throw error;
  }
};

export const formatForCSV = (participations) => {
  return participations.map(p => ({
    'Kullanıcı': p.kullanici?.ad_soyad || 'Bilinmeyen',
    'Email': p.kullanici?.email || '-',
    'Puan': p.puan || 0,
    'Doğru Sayısı': p.dogru_sayisi || 0,
    'Yanlış Sayısı': p.yanlis_sayisi || 0
  }));
};

