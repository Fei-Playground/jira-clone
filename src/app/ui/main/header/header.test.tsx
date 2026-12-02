import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { createRoutesStub } from "react-router";
import { withMainContext } from "@app/stories/utils";
import AboutRoute from "@app/routes/__main/about";
import { Header } from "./header";

beforeAll(() => {
  // jsdom does not implement matchMedia, which the ThemeProvider the header
  // needs subscribes to.
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }) as MediaQueryList;
});

const renderHeader = () => {
  const Stub = createRoutesStub([
    { path: "/", Component: () => withMainContext(Header) },
    { path: "/about", Component: AboutRoute },
  ]);

  return render(<Stub initialEntries={["/"]} />);
};

describe("Header", () => {
  it("renders the About control as a labelled link to the About page", () => {
    renderHeader();

    const aboutLink = screen.getByRole("link", {
      name: "About this website",
    });
    expect(aboutLink).toHaveAttribute("href", "/about");
    expect(screen.getByText("About")).toBeInTheDocument();
  });

  it("shows the About page when the About control is clicked", async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole("link", { name: "About this website" }));

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "About Jira Clone",
      })
    ).toBeInTheDocument();
  });

  it("keeps the header's other navigation links", () => {
    renderHeader();

    expect(screen.getByRole("link", { name: /Jira Clone/ })).toHaveAttribute(
      "href",
      "/"
    );
    expect(
      screen.getByRole("link", { name: "Go to my Github" })
    ).toHaveAttribute("href", "https://github.com/daniserrano7/jira-clone");
    expect(screen.getByText("Github")).toBeInTheDocument();
  });
});
