import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  query,
  where
} from 'firebase/firestore';
import { db } from '../firebase';

export const getUserAnswers = async (filters = {}) => {
  try {
    let q = collection(db, 'kullanici_cevap');
    
    if (filters.katilim_id) {
      q = query(q, where('katilim_id', '==', filters.katilim_id));
    }
    if (filters.soru_id) {
      q = query(q, where('soru_id', '==', filters.soru_id));
    }
    
    const querySnapshot = await getDocs(q);
    const answers = [];
    
    for (const docSnap of querySnapshot.docs) {
      const answerData = { id: docSnap.id, ...docSnap.data() };
      
      if (answerData.katilim_id) {
        const participationDoc = await getDoc(doc(db, 'yarisma_katilim', answerData.katilim_id));
        if (participationDoc.exists()) {
          answerData.katilim = { id: participationDoc.id, ...participationDoc.data() };
          
          if (answerData.katilim.kullanici_id) {
            const userDoc = await getDoc(doc(db, 'kullanici', answerData.katilim.kullanici_id));
            if (userDoc.exists()) {
              answerData.kullanici = { id: userDoc.id, ...userDoc.data() };
            }
          }
        }
      }
      
      if (answerData.soru_id) {
        const questionDoc = await getDoc(doc(db, 'soru', answerData.soru_id));
        if (questionDoc.exists()) {
          answerData.soru = { id: questionDoc.id, ...questionDoc.data() };
        }
      }
      
      answers.push(answerData);
    }
    
    return answers;
  } catch (error) {
    console.error('Cevap getirme hatası:', error);
    throw error;
  }
};

export const updateAnswer = async (id, data) => {
  try {
    const docRef = doc(db, 'kullanici_cevap', id);
    await updateDoc(docRef, {
      ...data,
      guncelleme_tarihi: new Date().toISOString()
    });
  } catch (error) {
    console.error('Cevap güncelleme hatası:', error);
    throw error;
  }
};

