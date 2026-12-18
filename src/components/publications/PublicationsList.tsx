'use client';

import 'katex/dist/katex.min.css';
import { useMemo, useState } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import type { PublicationEntry, PublicationsData } from '@/types/publications';

interface PublicationsListProps {
  data: PublicationsData;
  /** True when shown as a section of the one-page layout instead of its own page. */
  embedded?: boolean;
}

/** Title (a link when the paper has one, followed by a small badge), authors, venue, award. */
function Entry({ entry }: { entry: PublicationEntry }) {
  return (
    <li className="mb-[0.95rem]">
      {entry.link ? (
        <a href={entry.link.href} target="_blank" rel="noopener noreferrer" className="group">
          <span
            className="pub-title font-bold text-accent group-hover:underline"
            dangerouslySetInnerHTML={{ __html: entry.titleHtml }}
          />{' '}
          <span className="pub-badge ml-[0.3rem] inline-block rounded-[0.3rem] bg-[#fbbf24] px-[0.45em] py-[0.08em] align-[0.12em] text-[0.72em] font-bold leading-[1.35] text-[#1e293b]">
            {entry.link.label}
          </span>
        </a>
      ) : (
        <span
          className="pub-title font-bold text-foreground"
          dangerouslySetInnerHTML={{ __html: entry.titleHtml }}
        />
      )}
      <div className="pub-authors">{entry.authorsLine}</div>
      <div className="pub-detail">{entry.detail}</div>
      {entry.award && (
        <div className="pub-award font-bold text-[#dc2626] dark:text-red-400">
          {entry.award.endsWith('.') ? entry.award : `${entry.award}.`}
        </div>
      )}
    </li>
  );
}

function EntryList({ entries }: { entries: PublicationEntry[] }) {
  return (
    <ul className="list-disc pl-[1.35rem] text-[15.9px] leading-[1.55] text-neutral-700 marker:text-neutral-500">
      {entries.map((entry) => (
        <Entry key={entry.id} entry={entry} />
      ))}
    </ul>
  );
}

function GroupHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-[0.6rem] font-serif text-[1.2rem] font-bold text-primary">{children}</h2>;
}

export default function PublicationsList({ data, embedded = false }: PublicationsListProps) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);

  const tokens = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);
  const searching = tokens.length > 0;

  const { manuscripts, years } = useMemo(() => {
    const matches = (entry: PublicationEntry) => tokens.every((token) => entry.searchText.includes(token));
    return {
      manuscripts: data.manuscripts.filter(matches),
      years: data.years
        .map((group) => ({ ...group, papers: group.papers.filter(matches) }))
        .filter((group) => group.papers.length > 0),
    };
  }, [data, tokens]);

  // A search shows every matching manuscript; otherwise only the first few until expanded.
  const canCollapse = !searching && data.manuscripts.length > data.manuscriptsShown;
  const visibleManuscripts =
    canCollapse && !expanded ? manuscripts.slice(0, data.manuscriptsShown) : manuscripts;
  const nothingFound = manuscripts.length === 0 && years.length === 0;

  const Heading = embedded ? 'h2' : 'h1';

  return (
    <div>
      <Heading
        className={`font-serif font-bold text-primary ${embedded ? 'mb-2 text-2xl' : 'mb-2 text-4xl'}`}
      >
        {data.title}
      </Heading>

      <div className="mb-7 flex flex-col gap-4 border-b border-neutral-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        {data.note ? <p className="max-w-[34rem] text-sm text-neutral-500">{data.note}</p> : <span />}
        <div className="relative w-full shrink-0 sm:w-60">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by title, author, venue..."
            aria-label="Filter publications"
            className="w-full rounded-lg border border-neutral-200 bg-background py-1.5 pl-8 pr-3 text-[0.8rem] text-foreground placeholder:text-neutral-400 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
      </div>

      {nothingFound ? (
        <p className="py-8 text-sm text-neutral-500">No publications match &ldquo;{query.trim()}&rdquo;.</p>
      ) : (
        <>
          {visibleManuscripts.length > 0 && (
            <section>
              <GroupHeading>Manuscripts</GroupHeading>
              <EntryList entries={visibleManuscripts} />
              {canCollapse && (
                <button
                  type="button"
                  onClick={() => setExpanded(!expanded)}
                  aria-expanded={expanded}
                  className="ml-[1.35rem] mt-[0.1rem] cursor-pointer text-sm font-medium text-accent hover:underline"
                >
                  {expanded ? 'Show fewer ↑' : `Show all ${data.manuscripts.length} manuscripts ↓`}
                </button>
              )}
            </section>
          )}

          {visibleManuscripts.length > 0 && years.length > 0 && (
            <hr className="mb-[1.7rem] mt-[1.9rem] border-neutral-200" />
          )}

          {years.map((group, index) => (
            <section key={group.year} className={index === 0 ? undefined : 'mt-6'}>
              <GroupHeading>{group.year}</GroupHeading>
              <EntryList entries={group.papers} />
            </section>
          ))}
        </>
      )}
    </div>
  );
}
