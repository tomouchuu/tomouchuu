import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("CI's token can only read the repository", () => {
  const workflow = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");

  expect(workflow.match(/^ *permissions:.*(?:\n +[\w-]+: .*)*/gm)).toEqual(["permissions:\n  contents: read"]);
});
