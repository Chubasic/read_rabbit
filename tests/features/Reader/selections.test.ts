import { assertEquals } from "@std/assert";
import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import {
  fetchSelections,
  saveSelection,
} from "../../../src/features/Reader/api/index.ts";

// Deno has no window global; the Tauri mock runtime expects one.
// Deno provides crypto.getRandomValues natively, so the jsdom crypto
// polyfill from the Tauri mocking docs is not needed here.
(globalThis as Record<string, unknown>).window = globalThis;

type InvokeCall = { cmd: string; args: unknown };

Deno.test("saveSelection sends selection fields to save_selection", async () => {
  const calls: InvokeCall[] = [];
  mockIPC((cmd, args) => {
    calls.push({ cmd, args });
    if (cmd === "save_selection") return "selection-id-1";
  });
  try {
    const id = await saveSelection("book-1", {
      text: "hello world",
      sentence: "hello world, again.",
      locationHint: { page: 3 },
    });
    assertEquals(id, "selection-id-1");
    assertEquals(calls, [
      {
        cmd: "save_selection",
        args: {
          presave_selection: {
            book_id: "book-1",
            text: "hello world",
            sentence: "hello world, again.",
            page: 3,
          },
        },
      },
    ]);
  } finally {
    clearMocks();
  }
});

Deno.test("fetchSelections maps rows to StoredSelection", async () => {
  const calls: InvokeCall[] = [];
  mockIPC((cmd, args) => {
    calls.push({ cmd, args });
    if (cmd === "fetch_selections") {
      return [
        {
          id: "abc",
          bookId: "book-1",
          text: "hello world",
          sentence: "hello world, again.",
          page: 3,
          createdAt: "2026-12-31T00:00:00Z",
        },
      ];
    }
  });
  try {
    const selections = await fetchSelections("book-1");
    assertEquals(calls, [
      { cmd: "fetch_selections", args: { book_id: "book-1" } },
    ]);
    assertEquals(selections, [
      {
        id: "abc",
        bookId: "book-1",
        text: "hello world",
        sentence: "hello world, again.",
        locationHint: { page: 3 },
        createdAt: "2026-12-31T00:00:00Z",
      },
    ]);
  } finally {
    clearMocks();
  }
});
