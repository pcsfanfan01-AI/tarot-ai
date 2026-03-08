import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBouNji7o-67ZM7Bl2tSrHBceC4O6hgfYY",
  authDomain: "tarot-ai-284ad.firebaseapp.com",
  projectId: "tarot-ai-284ad",
  storageBucket: "tarot-ai-284ad.firebasestorage.app",
  messagingSenderId: "23799141715",
  appId: "1:23799141715:web:c305d5f77865588c70bda6"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
