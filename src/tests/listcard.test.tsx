import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import React from "react";
import ListCard from "../components/cards/ListCard";

describe("ListCard", () => {
  it("рендерит заголовок, счётчик и теги", () => {
    render(
      <MemoryRouter>
        <ListCard id="abc123" title="ДР 2025" itemsCount={3} tags={["books", "tech", "home"]} />
      </MemoryRouter>
    );
    expect(screen.getByText("ДР 2025")).toBeInTheDocument();
    expect(screen.getByText(/элементов:\s*3/i)).toBeInTheDocument();
    expect(screen.getByText("books")).toBeInTheDocument();
    expect(screen.getByText("tech")).toBeInTheDocument();
    expect(screen.getByText("home")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/list/abc123");
  });

  it("аккуратно рендерит без тегов и itemsCount", () => {
    render(
      <MemoryRouter>
        <ListCard id="x1" title="Без тегов" />
      </MemoryRouter>
    );
    expect(screen.getByText("Без тегов")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/list/x1");
  });
});
