import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import App from "./App.tsx";

afterEach(cleanup);

describe("Yaz tool screen", () => {
  it("shows the exact URL instruction and keeps Download disabled", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "Yaz" })).toBeTruthy();
    expect(
      screen.getByText("Paste a video or direct file URL. Yaz will prepare it for download."),
    ).toBeTruthy();
    expect(screen.getByLabelText("URL")).toBeTruthy();
    expect(screen.getByLabelText("Quality")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Download" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByText("Downloading is coming soon.")).toBeTruthy();
  });

  it("accepts a URL and a quality without enabling Download", () => {
    render(<App />);

    const input = screen.getByLabelText("URL") as HTMLInputElement;
    const select = screen.getByLabelText("Quality") as HTMLSelectElement;
    fireEvent.change(input, { target: { value: "https://example.com/video.mp4" } });
    fireEvent.change(select, { target: { value: "720p" } });

    expect(input.value).toBe("https://example.com/video.mp4");
    expect(select.value).toBe("720p");
    expect(screen.getByRole("button", { name: "Download" }).hasAttribute("disabled")).toBe(true);
  });
});
