import { describe, expect, it } from "vitest";

import { SITE_URL } from "@/lib/site";

import robots from "./robots";

describe("robots", () => {
  it("lets crawlers in, except for the bag and search results", () => {
    expect(robots().rules).toEqual({
      userAgent: "*",
      allow: "/",
      disallow: ["/sacola", "/*?q=", "/*&q="],
    });
  });

  it("points to the sitemap", () => {
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});
