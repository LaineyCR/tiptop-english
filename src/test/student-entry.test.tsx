import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("@/lib/progress", () => ({
  useStudent: () => ({ student: { name: "Léa", grade: "5ème", term: 1, deviceId: "test-device", verified: true }, save: vi.fn() }),
}));
vi.mock("@/lib/student.functions", () => ({ checkStudentName: vi.fn(), unlockStudent: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
import { Route } from "@/routes/index";

afterEach(cleanup);
describe("Student entry", () => {
  it("starts with an empty name even when the last student is verified", () => {
    const Home = Route.options.component;
    if (!Home) throw new Error("Missing home component");
    render(<QueryClientProvider client={new QueryClient()}><Home /></QueryClientProvider>);
    expect(screen.getByRole("textbox")).toHaveValue("");
  });
});