import { render, screen } from "@testing-library/react";
import React from "react";

function Hello() {
  return <h1>Привет, T‑Wish!</h1>;
}

test("рендерится заголовок", () => {
  render(<Hello />);
  expect(screen.getByText("Привет, T‑Wish!")).toBeInTheDocument();
});
