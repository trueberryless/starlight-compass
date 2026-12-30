import { afterEach, describe, expect, test, vi } from "vitest";

import { fetchWithRetry } from "../../libs/http";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("fetchWithRetry", () => {
  test("aborts a request which takes too long", async () => {
    const controller = new AbortController();
    const timeout = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(controller.signal);
    const fetch = vi.fn<typeof globalThis.fetch>(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new Error("aborted"))
          );
        })
    );

    const response = fetchWithRetry(
      fetch,
      "https://example.com",
      {},
      new Set()
    );
    controller.abort();

    await expect(response).rejects.toThrow("aborted");
    expect(timeout).toHaveBeenCalledWith(120_000);
  });
});
