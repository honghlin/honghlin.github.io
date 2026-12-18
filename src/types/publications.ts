/** One entry on the Publications page, ready to render. */
export interface PublicationEntry {
  id: string;
  /** Title as HTML; `$...$` segments are already typeset. */
  titleHtml: string;
  /** Second line, already punctuated: "A, B, and C." (ends with "*." for contribution order). */
  authorsLine: string;
  /** Third line: the venue sentence for papers, the label for manuscripts. */
  detail: string;
  award?: string;
  link?: { href: string; label: string };
  /** Lower-cased text that the search box matches against. */
  searchText: string;
}

export interface PublicationYearGroup {
  year: number;
  papers: PublicationEntry[];
}

export interface PublicationsData {
  title: string;
  note?: string;
  /** How many manuscripts are visible before "Show all" is clicked. */
  manuscriptsShown: number;
  manuscripts: PublicationEntry[];
  years: PublicationYearGroup[];
}
