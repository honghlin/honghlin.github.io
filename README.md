# honghlin.github.io

Source of [honghlin.github.io](https://honghlin.github.io/), the homepage of Honghao Lin.

Every push to `master` is built and published automatically by GitHub Actions
(about one to two minutes). Nothing needs to be installed locally.

## Everyday edits

| To change | Edit |
| --- | --- |
| Papers and manuscripts | `content/publications.toml` |
| Text of the home page | `content/bio.md` |
| Name, title, photo, email, icons, menu | `content/config.toml` |
| Photo | `public/avatar.jpg` |
| PDFs and other downloads | `public/files/` (served at `/files/...`) |

Then commit and push (for example with GitHub Desktop).

### Adding a paper

Copy a block in `content/publications.toml` and edit it. Entries are shown in
the order they appear in the file.

```toml
[[papers]]
title = 'A Title with Math $\ell_p$'
authors = "First Author, Honghao Lin, Last Author"
venue = "STOC 2027"
year = 2027
link = "https://arxiv.org/abs/0000.00000"   # optional
award = "Best Paper Award"                  # optional
```

- Write titles in `'single quotes'` so LaTeX backslashes need no escaping.
- Add `alphabetical = false` when the authors are in contribution order; the
  page then marks the author list with `*`.
- Write the venue in its short form (`"STOC 2027"`). The page spells it out as
  "In the ACM Symposium on Theory of Computing (STOC 2027)." using the
  `[venue_names]` table at the top of the file; add a line there for a venue
  that is not listed yet. A venue starting with "In " or "To appear in " is
  shown exactly as written.
- With a `link`, the title becomes the link and is followed by a small tag
  (arXiv, OpenReview, ...).

### Manuscripts

`[[manuscripts]]` blocks work the same way but need no `venue` or `year`.
They are labelled "Preprint" unless a `label` is given; adding
`date = "YYYY-MM"` shows a date after the label. Only the first
`manuscripts_shown` entries are visible until a visitor clicks "Show all".

When a manuscript is accepted, move its block under the published papers,
rename `[[manuscripts]]` to `[[papers]]`, add `venue` and `year`, and delete
its `label` line if it has one.

## If a push does not show up

Open the repository's **Actions** tab. A red run means the build stopped, and
the previous version of the site stays online. The usual cause is a typo in
`content/publications.toml` (a missing quote, or LaTeX that cannot be typeset);
the log names the entry.

## Previewing locally (optional)

Requires Node.js 22 or newer.

```
npm install
npm run dev
```

## Credits

Built on [PRISM](https://github.com/xyjoey/PRISM) by Jiale Liu (MIT License,
see `LICENSE`), with a custom publications page.
