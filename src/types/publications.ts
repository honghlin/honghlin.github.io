/** One row on the Publications page, ready to render. */
export interface PublicationEntry {
  id: string;
  /** Title as HTML; `$...$` segments are already typeset. */
  titleHtml: string;
  authors: string[];
  /** false = contribution order; a `*` is shown after the author list. */
  alphabetical: boolean;
  /** Venue for papers ("FOCS 2026"); label and date for manuscripts ("Preprint · Nov 2026"). */
  meta: string;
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
  /** The site owner's name as it appears in author lists. */
  me: string;
  /** How many manuscripts are visible before "Show all" is clicked. */
  manuscriptsShown: number;
  manuscripts: PublicationEntry[];
  years: PublicationYearGroup[];
}
