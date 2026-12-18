import {
  collection,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { db } from '../firebase';

export const getCategories = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'kategori'));
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Kategori getirme hatası:', error);
    throw error;
  }
};

export const getCategory = async (id) => {
  try {
    const docRef = doc(db, 'kategori', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      };
    } else {
      throw new Error('Kategori bulunamadı');
    }
  } catch (error) {
    console.error('Kategori getirme hatası:', error);
    throw error;
  }
};

export const addCategory = async (data) => {
  try {
    const docRef = await addDoc(collection(db, 'kategori'), {
      ...data,
      olusturma_tarihi: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    console.error('Kategori ekleme hatası:', error);
    throw error;
  }
};

export const updateCategory = async (id, data) => {
  try {
    const docRef = doc(db, 'kategori', id);
    await updateDoc(docRef, {
      ...data,
      guncelleme_tarihi: new Date().toISOString()
    });
  } catch (error) {
    console.error('Kategori güncelleme hatası:', error);
    throw error;
  }
};

export const deleteCategory = async (id) => {
  try {
    const docRef = doc(db, 'kategori', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Kategori silme hatası:', error);
    throw error;
  }
};

