import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import React from "react";

// Мокаем авторизацию
vi.mock("../app/AuthProvider", () => ({
  useAuth: () => ({
    user: { uid: "ME_UID", email: "me@example.com", displayName: "Я" },
    loading: false,
    isAuthed: true,
  }),
}));

// Мокаем Firebase API
const getProfile = vi.fn(async (uid: string) =>
  uid === "ME_UID"
    ? { name: "Я", email: "me@example.com", phone: "" }
    : uid === "OTHER"
      ? { name: "Друг", email: "friend@example.com", phone: "+79990001122" }
      : null
);
const getMyLists = vi.fn(async () => [{ id: "M1", title: "Мой список", visibility: "private" }]);
const getPublicListsByOwner = vi.fn(async () => [
  { id: "P1", title: "Публичный друга", visibility: "public" },
]);
vi.mock("../lib/api.firebase", () => ({
  getProfile,
  getMyLists,
  getPublicListsByOwner,
  upsertProfile: vi.fn(),
}));

import Profile from "../pages/Profile.jsx";

describe("Profile page", () => {
  it("открывает мой профиль по /u/me и показывает мои списки", async () => {
    render(
      <MemoryRouter initialEntries={["/u/me"]}>
        <Routes>
          <Route path="/u/:id" element={<Profile />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Я")).toBeInTheDocument();
      expect(screen.getByText("Мой список")).toBeInTheDocument();
    });
    expect(getProfile).toHaveBeenCalledWith("ME_UID");
    expect(getMyLists).toHaveBeenCalledWith("ME_UID");
  });

  it("открывает чужой профиль и показывает только публичные списки", async () => {
    render(
      <MemoryRouter initialEntries={["/u/OTHER"]}>
        <Routes>
          <Route path="/u/:id" element={<Profile />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Друг")).toBeInTheDocument();
      expect(screen.getByText("Публичный друга")).toBeInTheDocument();
    });
    expect(getProfile).toHaveBeenCalledWith("OTHER");
    expect(getPublicListsByOwner).toHaveBeenCalledWith("OTHER");
  });

  it("показывает «Профиль не найден», если профиля нет", async () => {
    render(
      <MemoryRouter initialEntries={["/u/NOPE"]}>
        <Routes>
          <Route path="/u/:id" element={<Profile />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Профиль не найден")).toBeInTheDocument();
    });
  });
});
