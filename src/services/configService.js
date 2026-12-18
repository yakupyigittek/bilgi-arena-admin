import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc
} from 'firebase/firestore';
import { db } from '../firebase';

const defaultConfig = {
  kolay_puan: 5,
  orta_puan: 10,
  zor_puan: 20,
  admin_emails: []
};

export const getConfig = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'config'));
    
    if (querySnapshot.empty) {
      await setDoc(doc(db, 'config', 'default'), defaultConfig);
      return defaultConfig;
    }
    
    const configDoc = querySnapshot.docs[0];
    return configDoc.data();
  } catch (error) {
    console.error('Config getirme hatası:', error);
    throw error;
  }
};

export const updateConfig = async (data) => {
  try {
    const querySnapshot = await getDocs(collection(db, 'config'));
    
    if (querySnapshot.empty) {
      await setDoc(doc(db, 'config', 'default'), data);
    } else {
      const configDoc = querySnapshot.docs[0];
      await updateDoc(doc(db, 'config', configDoc.id), data);
    }
  } catch (error) {
    console.error('Config güncelleme hatası:', error);
    throw error;
  }
};

