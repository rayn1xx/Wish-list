import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import React from "react";

// Мокаем Firebase API
const searchProfiles = vi.fn(async () => [
  { uid: "U1", name: "Ира Иванова", email: "ira@example.com", phone: "", publicCount: 1 },
]);
const searchPublicWishlists = vi.fn(async () => [
  {
    id: "WL1",
    title: "Подарки",
    tags: ["books"],
    visibility: "public",
    owner: { uid: "U1", name: "Ира Иванова", email: "ira@example.com" },
  },
]);
vi.mock("../lib/api.firebase", () => ({
  searchProfiles,
  searchPublicWishlists,
}));

import Search from "../pages/Search.jsx";

describe("Search page", () => {
  it("показывает найденных пользователей и их публичные списки", async () => {
    render(
      <MemoryRouter initialEntries={["/search?q=Ира"]}>
        <Routes>
          <Route path="/search" element={<Search />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/Поиск:/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Ира Иванова")).toBeInTheDocument();
      expect(screen.getByText("Подарки")).toBeInTheDocument();
    });

    expect(searchProfiles).toHaveBeenCalledWith("Ира");
    expect(searchPublicWishlists).toHaveBeenCalledWith("Ира");
  });

  it("показывает пустое состояние, если ничего не найдено", async () => {
    searchProfiles.mockResolvedValueOnce([]);
    searchPublicWishlists.mockResolvedValueOnce([]);

    render(
      <MemoryRouter initialEntries={["/search?q=zzzz"]}>
        <Routes>
          <Route path="/search" element={<Search />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Ничего не найдено/i)).toBeInTheDocument();
    });
  });
});
