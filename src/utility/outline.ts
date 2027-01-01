import type { PDFDocumentProxy } from "pdfjs-dist";
import type { OutlineEntry } from "../store/tableOfContents.ts";

type PdfOutlineNode = Awaited<ReturnType<PDFDocumentProxy["getOutline"]>>[number];

/** Maps a PDF.js outline to format-agnostic entries, resolving each
 * destination to a 1-based page number. Destinations that cannot be
 * resolved fall back to page 1. */
export async function mapOutline(
  pdfDoc: PDFDocumentProxy,
  nodes: PdfOutlineNode[],
): Promise<OutlineEntry[]> {
  return await nodes.reduce(async (accPromise: Promise<OutlineEntry[]>, node) => {
    const acc = await accPromise;
    const title = node.title.trim()
    if (!title) return acc;
    return [...acc, {
    title,
    page: await resolvePage(pdfDoc, node.dest),
    children: node.items?.length ? await mapOutline(pdfDoc, node.items) : [],
    }]
  }, Promise.resolve([]))
}

async function resolvePage<T>(
  pdfDoc: PDFDocumentProxy,
  dest: string | T[] | null,
): Promise<number> {
  if (!dest) return 1;
  try {
    const destination = typeof dest === "string"
      ? await pdfDoc.getDestination(dest)
      : dest;
    const ref = destination?.[0];
    if (!ref) return 1;
    const pageIndex = await pdfDoc.getPageIndex(ref);
    return pageIndex + 1;
  } catch {
    return 1;
  }
}
