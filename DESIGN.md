---
name: Everyone Walks
description: An advising ledger. Ruled sheets, serif figures and typed labels, built for staff who open it every week.
colors:
  primary: "#0039a6"
  page: "#f8f9fb"
  surface: "#ffffff"
  surface-2: "#edf1f6"
  ink: "#132038"
  ink-2: "#40536b"
  muted: "#59697d"
  rule: "#2f3b50"
  hairline: "#dae1eb"
  dropout: "#963653"
  enrolled: "#946416"
  graduate: "#196e64"
  comparison: "#416899"
typography:
  display:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontWeight: 500
    letterSpacing: "-0.03em"
  heading:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontWeight: 600
  body:
    fontFamily: "'Gill Sans', 'Gill Sans MT', Avenir, 'Segoe UI', sans-serif"
    fontSize: "15px"
    lineHeight: 1.5
  label:
    fontFamily: "'SFMono-Regular', Consolas, monospace"
    fontSize: "10.5px"
    fontWeight: 650
    letterSpacing: "0.1em"
  figure:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontFeature: "'lnum' 1, 'tnum' 1"
rounded:
  none: "0px"
  sm: "3px"
spacing:
  gutter: "32px"
  sheet: "22px"
---

# Everyone Walks

## Idea

The dashboard is a registrar's ledger, not a product landing page. Advisors and
financial-aid staff return to it weekly, so it should read like a well-kept record:
quiet, dense where it helps, and the same on every visit. The cover (the bear, the
record sleeve) is the only place that performs. Everything after it is a ruled sheet.

## Rules

1. **Rules, not boxes.** Content sits on the page and is separated by lines. A 2px
   ink rule opens a section or a figure. A 1px hairline divides parts inside it.
   No drop shadows, no hover lift, no tinted panels behind text.
2. **Square corners.** Radius is 0 for sheets and bars, 3px at most for inputs and
   buttons. Nothing is pill-shaped.
3. **Three voices.** Georgia for headings and every number a reader should remember.
   Gill Sans for reading text. Monospace capitals for labels: section numbers,
   figure numbers, column heads.
4. **One accent.** Plum (`dropout`) marks what is selected and what is above the
   cohort rate. Blue is for links. Gold and teal appear only as data colours.
5. **Selection is an underline.** Tabs, toggles and filters show the current choice
   with a plum rule under ink text. Unselected options are muted text.
6. **Figures are numbered.** Every chart is a figure with a typed number, a serif
   title and a one-sentence reading. The chart itself stays as designed.
7. **Numbers line up.** Tabular lining figures everywhere a number can be compared
   with the one above it.
8. **No icons for decoration.** An icon stays only where it is the data (the outreach
   waffle, the outcome glyphs) or a control with no room for a word.

## Components

- **Section head:** 2px rule, typed section number, serif title, one-paragraph intro.
- **Figure:** 2px rule, `FIGURE n` label, serif title, reading, chart, hairline, note.
  The Chart/Table switch is two typed words on the right.
- **Note:** a figure without a chart. Hairline on top, no number.
- **Sheet:** the Recommendations and findings layout. Numeral, title, a fact strip,
  then columns divided by hairlines.
- **Figure strip:** headline numbers in one ruled row divided by hairlines.
- **Contents rail:** a numbered text list. The current section is ink with a plum rule.
- **Field:** typed label over a square input with a hairline border.

## Do not

- Add a card with a shadow, a gradient, or a coloured top border.
- Use a pill, a chip, or a badge with a dot.
- Put a small-caps kicker over a heading unless it is the section number.
- Introduce a new colour for a new section.
