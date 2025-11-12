import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import {
  initializeAuth,
  getAuth,
  EmailAuthProvider,
  GithubAuthProvider,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import {
  Firestore,
  getFirestore,
  initializeFirestore,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getReactNativePersistence } from "firebase/auth/react-native";

const firebaseConfig = {
  apiKey: "AIzaSyDKpYW0iKy19o-JhmZnE9TOlMaCIxuHXy8",
  authDomain: "community-app-b0f7d.firebaseapp.com",
  projectId: "community-app-b0f7d",
  storageBucket: "community-app-b0f7d.appspot.com",
  messagingSenderId: "721239405185",
  appId: "1:721239405185:web:ba5e4ff765053c91181380",
  measurementId: "G-7E6MF9JENL",
};

function initializeFirebaseApp(): FirebaseApp {
  if (!getApps().length) {
    try {
      const app = initializeApp(firebaseConfig);
      // Auth는 이미 초기화되었을 수 있으므로 확인 후 초기화
      try {
        initializeAuth(app, {
          persistence: getReactNativePersistence(AsyncStorage),
        });
      } catch (authError: any) {
        // Auth가 이미 초기화된 경우 무시
        if (authError?.code !== "auth/already-initialized") {
          console.warn("Firebase Auth 초기화 경고:", authError);
        }
      }
      return app;
    } catch (error) {
      console.error("Firebase 초기화 실패:", error);
      throw error;
    }
  }
  return getApps()[0];
}

const app = initializeFirebaseApp();

const auth = getAuth(app);

let firestore: Firestore;

try {
  firestore = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true,
    useFetchStreams: false,
  });
} catch (firestoreError: any) {
  if (firestoreError?.code !== "failed-precondition") {
    console.warn("Firebase Firestore 초기화 경고:", firestoreError);
  }
  firestore = getFirestore(app);
}
const storage = getStorage(app);

export {
  app,
  auth,
  firestore,
  storage,
  EmailAuthProvider,
  GithubAuthProvider,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
};


