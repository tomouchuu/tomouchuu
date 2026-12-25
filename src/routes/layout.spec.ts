import { describe, it, expect, vi } from "vitest";
import { load } from "./+layout";
import { QueryClient } from "@tanstack/svelte-query";

vi.mock("$app/env", () => ({
  browser: true,
}));

describe("+layout.ts", () => {
  it("should configure QueryClient with browser mode", () => {
    const result = (load({} as any) as unknown as { queryClient: QueryClient }).queryClient;

    expect(result.getDefaultOptions().queries).toEqual(
      expect.objectContaining({
        enabled: true,
        staleTime: 60 * 1000,
      })
    );
  });
});
