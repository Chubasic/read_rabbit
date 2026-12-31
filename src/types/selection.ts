/**
 * A piece of text the user has highlighted in a document reader.
 * Format-agnostic: produced by any text-selectable document surface,
 * not only the PDF reader.
 */
export type Selection = {
  /** The exact text the user highlighted. Must be non-empty. */
  text: string;
  /** The full sentence containing the selection. */
  sentence: string;
  /** Minimal data needed to re-locate the selection in the document. */
  locationHint: {
    /** 1-based page number in the document's current presentation. */
    page: number;
  };
};

/** A selection persisted in the database, including storage metadata. */
export type StoredSelection = Selection & {
  id: string;
  bookId: string;
  createdAt: string;
};
