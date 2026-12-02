import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import routes from "@app/routes";
import AboutRoute, { meta } from "./about";

const DESCRIPTION =
  "What this project is: a simplified project manager for practicing Clean Architecture, server-side rendering and a semantic design system.";
const IMAGE = "https://jira-clone.fly.dev/static/images/readme/projects.png";
const URL = "https://jira-clone.fly.dev/about";
const TITLE = "Jira clone - About";

describe("About route", () => {
  it("renders the About heading and the paragraph describing the app", () => {
    render(<AboutRoute />);

    const heading = screen.getByRole("heading", {
      level: 1,
      name: "About Jira Clone",
    });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveClass("font-primary-black", "text-3xl", "text-font");
    expect(heading.parentElement).toHaveClass("mx-auto", "max-w-[640px]");

    expect(
      screen.getByText(
        "Jira Clone is a simplified project manager built for practicing Clean Architecture, server-side rendering and a fully semantic design system. Create projects, move issues across the board and discuss them in the comments, and every change is streamed to the other tabs watching the same board."
      )
    ).toHaveClass("font-primary-light", "text-lg", "text-font-subtle");
  });

  it("describes the About page in its meta tags", () => {
    expect(meta({} as Parameters<typeof meta>[0])).toEqual([
      { title: TITLE },
      { name: "charset", content: "utf-8" },
      { name: "viewport", content: "width=device-width,initial-scale=1" },
      { name: "title", content: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: URL },
      { name: "twitter:domain", content: "jira-clone.fly.dev" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: IMAGE },
      { name: "twitter:image:width", content: "1457" },
      { name: "twitter:image:height", content: "872" },
      { name: "twitter:image:alt", content: TITLE },
      { name: "twitter:creator", content: "@Jack_DanielSG" },
      { name: "twitter:creator:id", content: "Jack_DanielSG" },
      { property: "og:url", content: URL },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: TITLE },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:image", content: IMAGE },
    ]);
  });

  it("is registered at /about inside the main layout", () => {
    const mainLayout = routes.find(
      (entry) => entry.file === "routes/__main.tsx"
    );

    expect(mainLayout?.children).toContainEqual({
      path: "about",
      file: "routes/__main/about.tsx",
    });
  });
});
