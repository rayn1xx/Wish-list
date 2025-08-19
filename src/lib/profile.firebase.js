import { db } from "./firebase";
import { doc, getDoc, collection, getDocs, query, where, orderBy, limit } from "firebase/firestore";

export async function getUserById(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return { id: uid, ...snap.data() };
}

export async function getPublicWishlistsByUser(uid) {
  const q = query(
    collection(db, "wishlists"),
    where("ownerId", "==", uid),
    where("visibility", "==", "public"),
    orderBy("createdAt", "desc"),
    limit(100)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
