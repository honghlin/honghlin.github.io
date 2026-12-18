import katex from 'katex';
import type {
  PublicationEntry,
  PublicationsData,
  PublicationYearGroup,
} from '@/types/publications';

/** Shape of content/publications.toml as written by hand. */
interface RawEntry {
  title?: string;
  authors?: string;
  alphabetical?: boolean;
  link?: string;
  link_label?: string;
  // papers
  venue?: string;
  year?: number;
  award?: string;
  // manuscripts
  label?: string;
  date?: string;
}

export interface RawPublicationsFile {
  title?: string;
  /** Line shown under the page heading. */
  note?: string;
  me?: string;
  manuscripts_shown?: number;
  manuscripts?: RawEntry[];
  papers?: RawEntry[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Turns a title into HTML, typesetting `$...$` segments with KaTeX.
 * Invalid LaTeX stops the build with a message naming the title, so a typo
 * never reaches the live site as raw source.
 */
function renderTitle(title: string): string {
  const parts = title.split('$');
  if (parts.length % 2 === 0) {
    throw new Error(`publications.toml: unbalanced "$" in title: ${title}`);
  }

  return parts
    .map((part, index) => {
      if (index % 2 === 0) return escapeHtml(part);
      try {
        return katex.renderToString(part, { throwOnError: true });
      } catch (error) {
        throw new Error(
          `publications.toml: cannot typeset "$${part}$" in title: ${title}\n${(error as Error).message}`
        );
      }
    })
    .join('');
}

/** Plain version of a title for searching: "$\ell_p$ Sampling" -> "ell_p sampling". */
function plainTitle(title: string): string {
  return title.replace(/[$\\{}]/g, '');
}

function linkLabel(href: string): string {
  let host = '';
  try {
    host = new URL(href).hostname;
  } catch {
    throw new Error(`publications.toml: "${href}" is not a valid link`);
  }
  if (host.endsWith('arxiv.org')) return 'arXiv';
  if (host.endsWith('openreview.net')) return 'OpenReview';
  if (host.endsWith('doi.org')) return 'DOI';
  if (href.toLowerCase().endsWith('.pdf')) return 'PDF';
  return 'Link';
}

/** "2026-11" -> "Nov 2026". Anything else is shown as written. */
function formatDate(date: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(date.trim());
  if (!match) return date.trim();
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : date.trim();
}

function requireField<T>(value: T | undefined, field: string, where: string): T {
  if (value === undefined || value === null || value === '') {
    throw new Error(`publications.toml: ${where} is missing "${field}"`);
  }
  return value;
}

function buildEntry(raw: RawEntry, kind: 'manuscript' | 'paper', index: number): PublicationEntry {
  const where = raw.title ? `"${raw.title}"` : `${kind} #${index + 1}`;
  const title = requireField(raw.title, 'title', where);
  const authors = requireField(raw.authors, 'authors', where)
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);

  let meta: string;
  if (kind === 'paper') {
    meta = requireField(raw.venue, 'venue', where);
    requireField(raw.year, 'year', where);
  } else {
    meta = [raw.label || 'Preprint', raw.date ? formatDate(raw.date) : ''].filter(Boolean).join(' · ');
  }

  const link = raw.link
    ? { href: raw.link, label: raw.link_label || linkLabel(raw.link) }
    : undefined;

  return {
    id: `${kind}-${index}`,
    titleHtml: renderTitle(title),
    authors,
    alphabetical: raw.alphabetical !== false,
    meta,
    award: raw.award || undefined,
    link,
    searchText: [plainTitle(title), authors.join(' '), meta, raw.award || '', raw.year ?? '']
      .join(' ')
      .toLowerCase(),
  };
}

/** Converts the hand-written TOML into what the Publications page renders. */
export function buildPublicationsData(raw: RawPublicationsFile): PublicationsData {
  const manuscripts = (raw.manuscripts || []).map((entry, i) => buildEntry(entry, 'manuscript', i));

  // Group papers by year (newest first) and keep the file order inside a year.
  const byYear = new Map<number, PublicationEntry[]>();
  (raw.papers || []).forEach((entry, i) => {
    const built = buildEntry(entry, 'paper', i);
    const year = entry.year as number;
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year)!.push(built);
  });
  const years: PublicationYearGroup[] = Array.from(byYear.entries())
    .sort(([a], [b]) => b - a)
    .map(([year, papers]) => ({ year, papers }));

  const shown = raw.manuscripts_shown;

  return {
    title: raw.title || 'Publications',
    note: raw.note || undefined,
    me: raw.me || '',
    manuscriptsShown: typeof shown === 'number' && shown >= 0 ? shown : 3,
    manuscripts,
    years,
  };
}
