import { describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/svelte-query";
import { load } from "./+page";

const work = [
  { company: "Web Security", date: "March 2022 - Current", description: "", title: "UI Engineer", url: "" },
];

const runLoad = (queryClient: QueryClient) =>
  load({ parent: async () => ({ queryClient }) } as any) as Promise<{ work: unknown }>;

describe("/about/+page.ts", () => {
  it("hands over the work history the home page already cached", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["personal"], { name: "Thomas Moore", contact: {}, work });

    await expect(runLoad(queryClient)).resolves.toEqual({ work });
  });

  it("returns null without fetching when nothing is cached", async () => {
    const queryClient = new QueryClient();

    await expect(runLoad(queryClient)).resolves.toEqual({ work: null });
    expect(queryClient.getQueryState(["personal"])).toBeUndefined();
  });
});
