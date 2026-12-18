'use client';

import 'katex/dist/katex.min.css';
import { useMemo, useState } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import type { PublicationEntry, PublicationsData } from '@/types/publications';

interface PublicationsTimelineProps {
  data: PublicationsData;
  /** True when shown as a section of the one-page layout instead of its own page. */
  embedded?: boolean;
}

function EntryRow({ entry, me, muted }: { entry: PublicationEntry; me: string; muted: boolean }) {
  return (
    <li className="border-b border-neutral-100 py-3 first:pt-0 last:border-b-0 last:pb-0">
      <h3
        className="pub-title mb-1 text-[0.975rem] font-semibold leading-snug text-foreground"
        dangerouslySetInnerHTML={{ __html: entry.titleHtml }}
      />
      <p className="mb-1 text-[0.855rem] leading-normal text-neutral-600">
        {entry.authors.map((name, index) => (
          <span key={`${name}-${index}`}>
            {index > 0 && ', '}
            {name === me ? <span className="font-semibold text-foreground">{name}</span> : name}
          </span>
        ))}
        {!entry.alphabetical && <span title="Contributional order">*</span>}
      </p>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[0.78rem]">
        <span className={muted ? 'font-medium text-neutral-500' : 'font-semibold text-neutral-700'}>
          {entry.meta}
        </span>
        {entry.award && (
          <span className="rounded-full border border-amber-700/20 bg-amber-600/10 px-2 py-px text-[0.72rem] font-semibold text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-400">
            ★ {entry.award}
          </span>
        )}
        {entry.link && (
          <a
            href={entry.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-accent hover:underline"
          >
            {entry.link.label}
          </a>
        )}
      </div>
    </li>
  );
}

function Group({
  label,
  compactLabel,
  separated,
  children,
}: {
  label: string;
  compactLabel?: boolean;
  separated?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-[8rem_1fr] ${
        separated ? 'border-t border-neutral-200 pt-7' : ''
      }`}
    >
      <h2
        className={`font-serif font-bold leading-tight text-neutral-400 ${
          compactLabel ? 'pt-0.5 text-[1.15rem]' : 'text-[1.3rem]'
        }`}
      >
        {label}
      </h2>
      <div>{children}</div>
    </section>
  );
}

export default function PublicationsTimeline({ data, embedded = false }: PublicationsTimelineProps) {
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
        <div className="space-y-8">
          {visibleManuscripts.length > 0 && (
            <Group label="Manuscripts" compactLabel>
              <ul>
                {visibleManuscripts.map((entry) => (
                  <EntryRow key={entry.id} entry={entry} me={data.me} muted />
                ))}
              </ul>
              {canCollapse && (
                <button
                  type="button"
                  onClick={() => setExpanded(!expanded)}
                  aria-expanded={expanded}
                  className="mt-3 cursor-pointer text-[0.8rem] font-medium text-accent hover:underline"
                >
                  {expanded ? 'Show fewer ↑' : `Show all ${data.manuscripts.length} manuscripts ↓`}
                </button>
              )}
            </Group>
          )}

          {years.map((group, index) => (
            <Group
              key={group.year}
              label={String(group.year)}
              separated={index === 0 && visibleManuscripts.length > 0}
            >
              <ul>
                {group.papers.map((entry) => (
                  <EntryRow key={entry.id} entry={entry} me={data.me} muted={false} />
                ))}
              </ul>
            </Group>
          ))}
        </div>
      )}
    </div>
  );
}
