import { db } from "./storage";

const delay = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const id = (p = "id") => `${p}_${Math.random().toString(36).slice(2, 9)}`;

export const api = {
  async getMyLists() {
    await delay();
    const d = db.get();
    const arr = Object.values(d.lists)
      .filter((l) => l.owner === "me")
      .map((l) => ({
        id: l.id,
        title: l.title,
        tags: l.tags || [],
        itemsCount: (l.items || []).length,
      }));
    return arr.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  },

  async createList({ title, tags = [] }) {
    await delay();
    const d = db.get();
    const newId = id("list");
    d.lists[newId] = { id: newId, owner: "me", title: title.trim(), tags, items: [] };
    db.set(d);
    return d.lists[newId];
  },

  async getList(listId) {
    await delay();
    const d = db.get();
    const l = d.lists[listId];
    if (!l) return null;
    const items = (l.items || []).map((iid) => d.items[iid]).filter(Boolean);
    return { id: l.id, title: l.title, tags: l.tags || [], items };
  },

  async updateList(listId, patch) {
    await delay();
    const d = db.get();
    if (!d.lists[listId]) throw new Error("not found");
    d.lists[listId] = { ...d.lists[listId], ...patch };
    db.set(d);
    return d.lists[listId];
  },

  async removeList(listId) {
    await delay();
    const d = db.get();
    const l = d.lists[listId];
    if (!l) return;
    (l.items || []).forEach((iid) => delete d.items[iid]);
    delete d.lists[listId];
    db.set(d);
  },

  async addItem(listId, { title, url = "", price = null }) {
    await delay();
    const d = db.get();
    if (!d.lists[listId]) throw new Error("not found");
    const newId = id("item");
    d.items[newId] = {
      id: newId,
      list: listId,
      title: title.trim(),
      url,
      price: price ? Number(price) : null,
    };
    d.lists[listId].items.push(newId);
    db.set(d);
    return d.items[newId];
  },

  async updateItem(itemId, patch) {
    await delay();
    const d = db.get();
    if (!d.items[itemId]) throw new Error("not found");
    d.items[itemId] = { ...d.items[itemId], ...patch };
    db.set(d);
    return d.items[itemId];
  },

  async removeItem(itemId) {
    await delay();
    const d = db.get();
    const it = d.items[itemId];
    if (!it) return;
    const list = d.lists[it.list];
    if (list) list.items = (list.items || []).filter((x) => x !== itemId);
    delete d.items[itemId];
    db.set(d);
  },

  async search(q) {
    await delay();
    const s = (q || "").toLowerCase();
    const items = await this.getMyLists();
    const hits = items.filter(
      (l) => l.title.toLowerCase().includes(s) || (l.tags || []).some((t) => t.includes(s))
    );
    return { total: hits.length, items: hits };
  },

  async getUser(handle = "me") {
    await delay();
    const d = db.get();
    const me = d.users.me;
    return {
      handle,
      name: handle === "me" ? me.name : `@${handle}`,
      followers: 42,
      following: 17,
      lists: await this.getMyLists(),
    };
  },

  async getFeed() {
    await delay();
    return [
      { id: "f1", type: "new_list", author: "@alina", title: "Летние книги" },
      { id: "f2", type: "new_item", author: "@max", title: "Добавил «AirPods» в «ДР 2025»" },
      { id: "f3", type: "like", author: "@you", title: "Вам понравился список «Париж Trip»" },
    ];
  },
};
