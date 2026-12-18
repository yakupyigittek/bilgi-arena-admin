import {
  collection,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  writeBatch
} from 'firebase/firestore';
import { db } from '../firebase';

export const getQuizzes = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'yarisma'));
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Quiz getirme hatası:', error);
    throw error;
  }
};

export const getQuiz = async (id) => {
  try {
    const docRef = doc(db, 'yarisma', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      };
    } else {
      throw new Error('Quiz bulunamadı');
    }
  } catch (error) {
    console.error('Quiz getirme hatası:', error);
    throw error;
  }
};

export const getQuizQuestions = async (yarismaId) => {
  try {
    const q = query(collection(db, 'yarisma_soru'), where('yarisma_id', '==', yarismaId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Quiz soru getirme hatası:', error);
    throw error;
  }
};

export const createQuiz = async (data, questionIds) => {
  try {
    const batch = writeBatch(db);

    const quizRef = doc(collection(db, 'yarisma'));
    batch.set(quizRef, {
      ...data,
      olusturma_tarihi: new Date()
    });

    questionIds.forEach((questionId, index) => {
      const questionRef = doc(collection(db, 'yarisma_soru'));
      batch.set(questionRef, {
        yarisma_id: quizRef.id,
        soru_id: questionId,
        soru_sirasi: index + 1
      });
    });

    await batch.commit();
    return quizRef.id;
  } catch (error) {
    console.error('Quiz oluşturma hatası:', error);
    throw error;
  }
};

export const updateQuiz = async (id, data) => {
  try {
    const docRef = doc(db, 'yarisma', id);
    await updateDoc(docRef, {
      ...data,
      guncelleme_tarihi: new Date()
    });
  } catch (error) {
    console.error('Quiz güncelleme hatası:', error);
    throw error;
  }
};

export const deleteQuiz = async (id) => {
  try {
    const batch = writeBatch(db);

    const questions = await getQuizQuestions(id);
    questions.forEach(q => {
      const questionRef = doc(db, 'yarisma_soru', q.id);
      batch.delete(questionRef);
    });

    const quizRef = doc(db, 'yarisma', id);
    batch.delete(quizRef);

    await batch.commit();
  } catch (error) {
    console.error('Quiz silme hatası:', error);
    throw error;
  }
};

export const updateQuizQuestions = async (yarismaId, questionIds) => {
  try {
    const batch = writeBatch(db);

    const existingQuestions = await getQuizQuestions(yarismaId);
    existingQuestions.forEach(q => {
      const questionRef = doc(db, 'yarisma_soru', q.id);
      batch.delete(questionRef);
    });

    questionIds.forEach((questionId, index) => {
      const questionRef = doc(collection(db, 'yarisma_soru'));
      batch.set(questionRef, {
        yarisma_id: yarismaId,
        soru_id: questionId,
        soru_sirasi: index + 1
      });
    });

    await batch.commit();
  } catch (error) {
    console.error('Quiz soru güncelleme hatası:', error);
    throw error;
  }
};

