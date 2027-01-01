import { assertEquals } from "@std/assert";
import { mapOutline } from "../../../src/utility/outline.ts";

type PdfDoc = Parameters<typeof mapOutline>[0];
type OutlineNodes = Parameters<typeof mapOutline>[1];

function fakePdfDoc(
  pageIndexByRefNum: Record<number, number>,
  namedDestinations: Record<string, Array<{ num: number; gen: number }> | null> = {},
): PdfDoc {
  return {
    getDestination: (id: string) =>
      Promise.resolve(namedDestinations[id] ?? null),
    getPageIndex: (ref: { num: number }) =>
      Promise.resolve(pageIndexByRefNum[ref.num]),
  } as unknown as PdfDoc;
}

Deno.test("mapOutline resolves array destinations to 1-based pages", async () => {
  const pdfDoc = fakePdfDoc({ 20: 4 });
  const nodes = [
    { title: "Chapter 1", dest: [{ num: 20, gen: 0 }], items: [] },
  ] as unknown as OutlineNodes;
  const entries = await mapOutline(pdfDoc, nodes);
  assertEquals(entries, [{ title: "Chapter 1", page: 5, children: [] }]);
});

Deno.test("mapOutline resolves named destinations", async () => {
  const pdfDoc = fakePdfDoc({ 20: 4 }, { ch2: [{ num: 20, gen: 0 }] });
  const nodes = [
    { title: "Chapter 2", dest: "ch2", items: [] },
  ] as unknown as OutlineNodes;
  const entries = await mapOutline(pdfDoc, nodes);
  assertEquals(entries, [{ title: "Chapter 2", page: 5, children: [] }]);
});

Deno.test("mapOutline maps nested children recursively", async () => {
  const pdfDoc = fakePdfDoc({ 20: 4, 30: 9 });
  const nodes = [
    {
      title: "Parent",
      dest: [{ num: 20, gen: 0 }],
      items: [{ title: "Child", dest: [{ num: 30, gen: 0 }], items: [] }],
    },
  ] as unknown as OutlineNodes;
  const entries = await mapOutline(pdfDoc, nodes);
  assertEquals(entries, [
    {
      title: "Parent",
      page: 5,
      children: [{ title: "Child", page: 10, children: [] }],
    },
  ]);
});

Deno.test("mapOutline falls back to page 1 for missing destinations", async () => {
  const pdfDoc = fakePdfDoc({}, { missing: null });
  const nodes = [
    { title: "No dest", dest: null, items: [] },
    { title: "Unknown named", dest: "missing", items: [] },
  ] as unknown as OutlineNodes;
  const entries = await mapOutline(pdfDoc, nodes);
  assertEquals(entries, [
    { title: "No dest", page: 1, children: [] },
    { title: "Unknown named", page: 1, children: [] },
  ]);
});

Deno.test("mapOutline maps an empty outline to an empty list", async () => {
  const pdfDoc = fakePdfDoc({});
  assertEquals(await mapOutline(pdfDoc, []), []);
});

Deno.test("mapOutline skips nodes with empty titles", async () => {
  const pdfDoc = fakePdfDoc({ 20: 4 });
  const nodes = [
    { title: "", dest: [{ num: 20, gen: 0 }], items: [] },
    { title: "   ", dest: [{ num: 20, gen: 0 }], items: [] },
    { title: "Chapter 1", dest: [{ num: 20, gen: 0 }], items: [] },
  ] as unknown as OutlineNodes;
  const entries = await mapOutline(pdfDoc, nodes);
  assertEquals(entries, [{ title: "Chapter 1", page: 5, children: [] }]);
});

Deno.test("mapOutline trims titles", async () => {
  const pdfDoc = fakePdfDoc({ 20: 4 });
  const nodes = [
    { title: "  Chapter 1  ", dest: [{ num: 20, gen: 0 }], items: [] },
  ] as unknown as OutlineNodes;
  const entries = await mapOutline(pdfDoc, nodes);
  assertEquals(entries, [{ title: "Chapter 1", page: 5, children: [] }]);
});
