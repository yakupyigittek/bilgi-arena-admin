import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext({});

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkAdminAuth = async (user) => {
    try {
      if (!user?.uid || !user.email) return false;

      const adminSnapshot = await getDoc(doc(db, 'admin', user.uid));
      return adminSnapshot.exists() && adminSnapshot.data().email === user.email;
    } catch (error) {
      console.error('Admin yetki kontrol hatası:', error);
      return false;
    }
  };

  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const adminStatus = await checkAdminAuth(userCredential.user);
      
      if (!adminStatus) {
        await signOut(auth);
        throw new Error('Bu email adresi yetkili değildir.');
      }
      
      setCurrentUser(userCredential.user);
      setIsAdmin(true);
      return { success: true };
    } catch (error) {
      console.error(' Giriş hatası:', error);
      console.error(' Hata kodu:', error.code);
      console.error(' Hata mesajı:', error.message);
      
      let errorMessage = 'Giriş başarısız. Lütfen tekrar deneyin.';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'Kullanıcı bulunamadı. Firebase Console\'da Authentication > Users bölümünden kullanıcıyı kontrol edin.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Şifre hatalı. Şifrenizi kontrol edin.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Geçersiz email adresi.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Çok fazla başarısız deneme. Lütfen daha sonra tekrar deneyin.';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'Geçersiz email veya şifre.';
      } else if (error.message.includes('yetkili değildir')) {
        errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setIsAdmin(false);
    } catch (error) {
      console.error('Çıkış hatası:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const adminStatus = await checkAdminAuth(user);
        if (adminStatus) {
          setCurrentUser(user);
          setIsAdmin(true);
        } else {
          await signOut(auth);
          setCurrentUser(null);
          setIsAdmin(false);
        }
      } else {
        setCurrentUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    isAdmin,
    login,
    logout,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

