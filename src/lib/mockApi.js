const lists = [
  { id: "birthday", title: "ДР 2025", itemsCount: 3, cover: "", tags: ["tech", "books"] },
  { id: "newyear", title: "НГ 2026", itemsCount: 2, cover: "", tags: ["warm", "home"] },
  { id: "travel", title: "Париж Trip", itemsCount: 4, cover: "", tags: ["travel"] },
];

const itemsByList = {
  birthday: [
    { id: "i1", title: "Наушники", url: "#", price: 12000, image: "" },
    { id: "i2", title: "Книга по продукту", url: "#", price: 1500, image: "" },
    { id: "i3", title: "Кофемолка", url: "#", price: 4500, image: "" },
  ],
  newyear: [
    { id: "i4", title: "Плед", url: "#", price: 3000, image: "" },
    { id: "i5", title: "Фонарь", url: "#", price: 2200, image: "" },
  ],
  travel: [
    { id: "i6", title: "Рюкзак 30L", url: "#", price: 6900, image: "" },
    { id: "i7", title: "Power Bank", url: "#", price: 2400, image: "" },
    { id: "i8", title: "Бутылка", url: "#", price: 1500, image: "" },
    { id: "i9", title: "Путеводитель", url: "#", price: 1900, image: "" },
  ],
};

export const api = {
  async getMyLists() {
    await new Promise((r) => setTimeout(r, 150)); // имитация сети
    return lists;
  },
  async getList(id) {
    await new Promise((r) => setTimeout(r, 150));
    const base = lists.find((l) => l.id === id);
    if (!base) return null;
    return { ...base, items: itemsByList[id] || [] };
  },
  async search(q) {
    await new Promise((r) => setTimeout(r, 120));
    const s = (q || "").toLowerCase();
    const hits = lists.filter(
      (l) => l.title.toLowerCase().includes(s) || (l.tags || []).some((t) => t.includes(s))
    );
    return { total: hits.length, items: hits };
  },
  async getUser(handle = "me") {
    await new Promise((r) => setTimeout(r, 120));
    return {
      handle,
      name: handle === "me" ? "Мой профиль" : `@${handle}`,
      bio: "Люблю технику, книги и путешествия",
      followers: 42,
      following: 17,
      lists,
    };
  },
  async getFeed() {
    await new Promise((r) => setTimeout(r, 150));
    return [
      { id: "f1", type: "new_list", author: "@alina", title: "Летние книги" },
      { id: "f2", type: "new_item", author: "@max", title: "Добавил «AirPods» в «ДР 2025»" },
      { id: "f3", type: "like", author: "@you", title: "Вам понравился список «Париж Trip»" },
    ];
  },
};
