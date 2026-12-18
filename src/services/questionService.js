import {
  collection,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where
} from 'firebase/firestore';
import { db } from '../firebase';

export const getQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'soru'));
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Soru getirme hatası:', error);
    throw error;
  }
};

export const getQuestion = async (id) => {
  try {
    const docRef = doc(db, 'soru', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      };
    } else {
      throw new Error('Soru bulunamadı');
    }
  } catch (error) {
    console.error('Soru getirme hatası:', error);
    throw error;
  }
};

export const getQuestionsByCategory = async (categoryId) => {
  try {
    const q = query(collection(db, 'soru'), where('kategori_id', '==', categoryId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Kategoriye göre soru getirme hatası:', error);
    throw error;
  }
};

export const addQuestion = async (data) => {
  try {
    const docRef = await addDoc(collection(db, 'soru'), {
      ...data,
      olusturma_tarihi: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    console.error('Soru ekleme hatası:', error);
    throw error;
  }
};

export const updateQuestion = async (id, data) => {
  try {
    const docRef = doc(db, 'soru', id);
    await updateDoc(docRef, {
      ...data,
      guncelleme_tarihi: new Date().toISOString()
    });
  } catch (error) {
    console.error('Soru güncelleme hatası:', error);
    throw error;
  }
};

export const deleteQuestion = async (id) => {
  try {
    const docRef = doc(db, 'soru', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Soru silme hatası:', error);
    throw error;
  }
};

export const getDefaultPoint = (zorluk) => {
  const pointMap = {
    'Kolay': 5,
    'Orta': 10,
    'Zor': 20
  };
  return pointMap[zorluk] || 5;
};

