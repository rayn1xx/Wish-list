import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import React from "react";

// Мокаем авторизацию
vi.mock("../app/AuthProvider", () => ({
  useAuth: () => ({
    user: { uid: "UID_1", email: "test@example.com" },
    loading: false,
    isAuthed: true,
  }),
}));

const getMyLists = vi.fn(async () => [
  { id: "L1", title: "ДР 2025", itemsCount: 2, tags: ["books"], visibility: "public" },
  { id: "L2", title: "Париж", itemsCount: 4, tags: ["travel"], visibility: "private" },
]);
vi.mock("../lib/api.firebase", () => ({
  getMyLists,
  createList: vi.fn(async () => ({ id: "NEW" })),
}));

import Lists from "../pages/Lists.jsx";

describe("Lists page", () => {
  it("показывает списки пользователя", async () => {
    render(
      <MemoryRouter>
        <Lists />
      </MemoryRouter>
    );

    expect(screen.getByText("Мои списки")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("ДР 2025")).toBeInTheDocument();
      expect(screen.getByText("Париж")).toBeInTheDocument();
    });
    expect(getMyLists).toHaveBeenCalledWith("UID_1");
  });

  it("показывает пустое состояние, если списков нет", async () => {
    getMyLists.mockResolvedValueOnce([]);
    render(
      <MemoryRouter>
        <Lists />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText("У вас нет списков")).toBeInTheDocument();
    });
  });
});
