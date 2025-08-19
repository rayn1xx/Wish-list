import { auth, googleProvider } from "./firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  updateProfile,
} from "firebase/auth";

export async function signUpEmail(email, password, displayName) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) await updateProfile(cred.user, { displayName });
  return cred.user;
}

export function signInEmail(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signInGoogle() {
  try {
    return await signInWithPopup(auth, googleProvider);
  } catch (e) {
    await signInWithRedirect(auth, googleProvider);
    return getRedirectResult(auth);
  }
}

export function logout() {
  return signOut(auth);
}
