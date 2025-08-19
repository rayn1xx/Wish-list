import { db } from "./firebase";
import {
  addDoc,
  collection,
  serverTimestamp,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  setDoc,
  query,
  where,
  orderBy,
  startAt,
  endAt,
  limit,
  getCountFromServer,
} from "firebase/firestore";
import {
  onSnapshot,
  limit as qlimit,
} from "firebase/firestore";

export function watchPublicFeed(onNext, onError, opts = {}) {
  const { pageSize = 20 } = opts;
  const qRef = query(
    collection(db, "wishlists"),
    where("visibility", "==", "public"),
    qlimit(pageSize)
  );

  return onSnapshot(
    qRef,
    (snap) => {
      const rows = snap.docs
        .map((d) => {
          const x = d.data();
          return {
            id: d.id,
            title: x.title,
            tags: x.tags || [],
            ownerId: x.ownerId,
            visibility: x.visibility,
            createdAt: x.createdAt || null,
            itemsCount: x.itemsCount ?? 0,
          };
        })
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      onNext(rows);
    },
    (e) => {
      // Без console.error — чтобы не было красных сообщений
      if (onError) onError(e);
    }
  );
}


export function watchItems(listId, onNext, onError, opts = {}) {
  const { pageSize = 50 } = opts;
  const q = query(
    collection(db, "items"),
    where("listId", "==", listId),
    orderBy("createdAt", "desc"),
    qlimit(pageSize)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      onNext(rows);
    },
    onError
  );
}

export async function getProfileSafe(uid) {
  try {
    const ref = doc(db, "profiles", uid);
    const snap = await getDoc(ref);
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch {
    return null;
  }
}

const COL_WISHLISTS = collection(db, "wishlists");
const COL_ITEMS = collection(db, "items");
const COL_PROFILES = collection(db, "profiles");

const mapDocs = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

/** Создание/обновление публичного профиля пользователя */
export async function upsertProfile({ uid, displayName, email, phoneNumber }) {
  if (!uid) return;
  const ref = doc(db, "profiles", uid);

  const base = {
    name: displayName || "",
    nameLower: (displayName || "").trim().toLowerCase(),
    email: email || "",
    emailLower: (email || "").trim().toLowerCase(),
    phone: phoneNumber || "",
    phoneDigits: (phoneNumber || "").replace(/\D+/g, ""),
    updatedAt: serverTimestamp(),
  };

  try {
    const cur = await getDoc(ref);
    if (cur.exists()) {
      await updateDoc(ref, base);
    } else {
      await setDoc(ref, { ...base, createdAt: serverTimestamp() });
    }
  } catch (e) {
    // например, если не было прав — пробуем создать
    // await setDoc(ref, { ...base, createdAt: serverTimestamp() });
  }
}

/** Создать список с полем visibility */
export async function createList(uid, { title, tags = [], visibility = "private" }) {
  const refDoc = await addDoc(COL_WISHLISTS, {
    ownerId: uid,
    title: String(title || "").trim(),
    tags,
    visibility: visibility === "public" ? "public" : "private",
    createdAt: serverTimestamp(),
  });
  return { id: refDoc.id };
}

/** Мои списки (без realtime) */
export async function getMyLists(uid) {
  const snap = await getDocs(query(COL_WISHLISTS, where("ownerId", "==", uid)));
  const rows = mapDocs(snap);
  return rows.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
}

/** Добавить элемент (без фото) */
export async function addItem(listId, { title, url = "", price = "" }) {
  const refDoc = await addDoc(COL_ITEMS, {
    listId,
    title: String(title || "").trim(),
    url: String(url || "").trim(),
    price: price === "" || price == null ? null : Number(price),
    createdAt: serverTimestamp(),
  });
  return { id: refDoc.id };
}

/** Подробности списка + его элементы */
export async function getList(id) {
  const d = await getDoc(doc(db, "wishlists", id));
  if (!d.exists()) return null;
  const base = { id: d.id, ...d.data() };

  const isnap = await getDocs(query(COL_ITEMS, where("listId", "==", id)));
  const items = mapDocs(isnap).sort(
    (a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0)
  );
  return { ...base, items };
}

/** === Поиск профилей: имя (prefix), email, телефон, + прямой uid ===
 * Возвращает [{ uid, name, email, phone, publicCount }]
 */
export async function searchProfiles(rawQ) {
  const qText = (rawQ || "").trim();
  if (!qText) return [];

  const emailLower = qText.includes("@") ? qText.toLowerCase() : null;
  const phoneDigits = /^\+?\d[\d\s\-()]+$/.test(qText) ? qText.replace(/\D+/g, "") : null;
  const nameLower = qText.toLowerCase();

  let users = [];

  // 1) точный email
  if (emailLower) {
    const s = await getDocs(query(COL_PROFILES, where("emailLower", "==", emailLower), limit(10)));
    users = users.concat(mapDocs(s));
  }

  // 2) точный телефон (только цифры)
  if (phoneDigits) {
    const s = await getDocs(
      query(COL_PROFILES, where("phoneDigits", "==", phoneDigits), limit(10))
    );
    users = users.concat(mapDocs(s));
  }

  // 3) префикс по имени
  {
    const s = await getDocs(
      query(
        COL_PROFILES,
        orderBy("nameLower"),
        startAt(nameLower),
        endAt(nameLower + "\uf8ff"),
        limit(10)
      )
    );
    users = users.concat(mapDocs(s));
  }

  // 4) прямой uid (если ввели длинную строку)
  if (qText.length >= 10) {
    try {
      const d = await getDoc(doc(db, "profiles", qText));
      if (d.exists()) users.push({ id: d.id, ...d.data() });
    } catch {}
  }

  // уникализируем по uid
  const seen = new Set();
  const uniq = [];
  for (const u of users) {
    const uid = u.id;
    if (!uid || seen.has(uid)) continue;
    seen.add(uid);

    // считаем количество публичных списков
    let publicCount = 0;
    try {
      const agg = await getCountFromServer(
        query(COL_WISHLISTS, where("ownerId", "==", uid), where("visibility", "==", "public"))
      );
      publicCount = agg.data().count || 0;
    } catch {}

    uniq.push({
      uid,
      name: u.name || "",
      email: u.email || "",
      phone: u.phone || "",
      publicCount,
    });
  }

  return uniq;
}

/** Публичные списки конкретного пользователя */
export async function getPublicListsByOwner(uid) {
  const snap = await getDocs(
    query(COL_WISHLISTS, where("ownerId", "==", uid), where("visibility", "==", "public"))
  );
  const rows = mapDocs(snap);
  return rows.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
}

/** Совмещённый поиск публичных списков по запросу (люди → их публичные списки) */
export async function searchPublicWishlists(rawQ) {
  const people = await searchProfiles(rawQ);
  const results = [];
  for (const p of people) {
    const lists = await getPublicListsByOwner(p.uid);
    for (const l of lists)
      results.push({ ...l, owner: { uid: p.uid, name: p.name, email: p.email } });
  }
  return results.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
}
