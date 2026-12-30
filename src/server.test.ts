import { describe, expect, it } from "vite-plus/test";
import { createHandler } from "./server.ts";

describe("health route", () => {
  it("returns 200 with ok status", async () => {
    const { handler, dispose } = createHandler();
    try {
      const response = await handler(new Request("http://localhost/health"));
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain("application/json");
      expect(await response.json()).toEqual({ status: "ok" });
    } finally {
      await dispose();
    }
  });
});
