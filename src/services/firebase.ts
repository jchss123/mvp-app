import { Platform } from "react-native";

// Dynamically require platform-specific Firebase module so that web doesn't
// attempt to load react-native auth and native doesn't attempt to load web-only APIs.
// We then re-export the selected module's exports.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const mod = Platform.OS === "web" ? require("./firebase.web") : require("./firebase.native");

export const app = mod.app;
export const auth = mod.auth;
export const firestore = mod.firestore;
export const storage = mod.storage;
export const analytics = mod.analytics;
export const EmailAuthProvider = mod.EmailAuthProvider;
export const GithubAuthProvider = mod.GithubAuthProvider;
export const GoogleAuthProvider = mod.GoogleAuthProvider;
export const signInWithEmailAndPassword = mod.signInWithEmailAndPassword;
export const createUserWithEmailAndPassword = mod.createUserWithEmailAndPassword;
export const signOut = mod.signOut;
export const onAuthStateChanged = mod.onAuthStateChanged;
export type User = typeof mod.User extends new (...args: any) => infer T ? T : any;


