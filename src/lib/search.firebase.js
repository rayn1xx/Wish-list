import { db } from "./firebase";
import { collection, getDocs, query, where, orderBy, limit } from "firebase/firestore";

const USERS = collection(db, "users");
const WISHLISTS = collection(db, "wishlists");

const isEmail = (q) => q.includes("@") && q.includes(".");
const normalizePhone = (q) => {
  const digits = (q || "").replace(/\D/g, "");
  if (!digits) return null;
  return digits.startsWith("+") ? digits : `+${digits}`;
};

export async function findUsersByEmail(email) {
  const emailLower = email.trim().toLowerCase();
  const q = query(USERS, where("emailLower", "==", emailLower), limit(10));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function findUsersByPhone(phoneRaw) {
  const e164 = normalizePhone(phoneRaw);
  if (!e164) return [];
  const q = query(USERS, where("phoneE164", "==", e164), limit(10));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function findUsersByNamePrefix(name) {
  const s = name.trim().toLowerCase();
  if (!s) return [];
  const q = query(
    USERS,
    where("displayNameLower", ">=", s),
    where("displayNameLower", "<", s + "\uf8ff"),
    limit(20)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getPublicWishlistsByUser(uid) {
  const q = query(
    WISHLISTS,
    where("ownerId", "==", uid),
    where("visibility", "==", "public"),
    orderBy("createdAt", "desc"),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function searchUsersWithLists(input) {
  const qraw = (input || "").trim();
  if (!qraw) return [];
  let users = [];
  if (isEmail(qraw)) {
    users = await findUsersByEmail(qraw);
  } else if (/\d/.test(qraw)) {
    users = await findUsersByPhone(qraw);
    if (users.length === 0) {
      users = await findUsersByNamePrefix(qraw);
    }
  } else {
    users = await findUsersByNamePrefix(qraw);
  }
  const enriched = await Promise.all(
    users.map(async (u) => ({
      user: u,
      lists: await getPublicWishlistsByUser(u.id),
    }))
  );
  return enriched.filter((e) => e.lists.length > 0);
}
