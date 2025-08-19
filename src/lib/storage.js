const KEY = "wishlist.data.v1";

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}
function write(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

function ensureSeed(data) {
  if (data.__seeded) return data;
  const seeded = {
    users: { me: { handle: "me", name: "Мой профиль" } },
    lists: {
      birthday: {
        id: "birthday",
        owner: "me",
        title: "ДР 2025",
        tags: ["tech", "books"],
        items: ["i1", "i2"],
      },
      travel: {
        id: "travel",
        owner: "me",
        title: "Париж Trip",
        tags: ["travel"],
        items: ["i3", "i4"],
      },
    },
    items: {
      i1: { id: "i1", list: "birthday", title: "Наушники", url: "#", price: 12000 },
      i2: { id: "i2", list: "birthday", title: "Книга", url: "#", price: 1500 },
      i3: { id: "i3", list: "travel", title: "Рюкзак 30L", url: "#", price: 6900 },
      i4: { id: "i4", list: "travel", title: "Power Bank", url: "#", price: 2400 },
    },
    follows: {},
    __seeded: true,
  };
  write(seeded);
  return seeded;
}

export const db = {
  get() {
    return ensureSeed(read());
  },
  set(newData) {
    write(newData);
  },
};
