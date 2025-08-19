import { db } from "./firebase";
import { doc, getDoc, setDoc, serverTimestamp, updateDoc } from "firebase/firestore";

export async function ensureUserProfile(u) {
  if (!u) return;
  const ref = doc(db, "users", u.uid);
  const snap = await getDoc(ref);
  const base = {
    displayName: u.displayName || "",
    displayNameLower: (u.displayName || "").toLowerCase(),
    emailLower: (u.email || "").toLowerCase(),
    createdAt: serverTimestamp(),
  };
  if (!snap.exists()) {
    await setDoc(ref, base);
  } else {
    await updateDoc(ref, {
      displayName: base.displayName,
      displayNameLower: base.displayNameLower,
      emailLower: base.emailLower,
    });
  }
}
