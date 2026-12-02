// Six recommendations as briefing sheets: evidence, action, and what to track.
// Every figure is computed from the full study cohort (not the dashboard filters).
import { useEffect, useMemo, useState } from 'react';
import { STUDENTS, summarize, num, pct } from '../lib/data.js';
import { useInView } from './charts';
import { Section } from './ui.jsx';
import './recommendations.css';

const GOALS = { retention: 'Retention', revenue: 'Tuition revenue', graduation: 'Graduation' };
const DEFAULT_PINS = ['noshow', 'plan', 'grant'];
const STORE = 'ew-rec-plan-v1';

function useRecs() {
  return useMemo(() => {
    const S = STUDENTS, all = summarize(S);
    const sum = (f) => summarize(S.filter(f));
    const share = (list, f) => list.filter(f).length / list.length;
    const bar = (label, s) => ({ label, rate: s.dropRate, n: s.n });

    // 1 · no-shows
    const noSit = sum((s) => s.e1 > 0 && s.ev1 === 0);
    const satNone = sum((s) => s.e1 > 0 && s.ev1 > 0 && s.a1 === 0);
    const passedSome = sum((s) => s.e1 > 0 && s.a1 > 0);
    const zero = sum((s) => s.e1 > 0 && s.a1 === 0);

    // 2 · passing but behind on tuition
    const allBehind = sum((s) => s.pass1 === 1 && !s.tuitionOk);
    const allPaid = sum((s) => s.pass1 === 1 && s.tuitionOk);
    const halfBehind = sum((s) => s.pass1 >= 0.5 && !s.tuitionOk);
    const bothBehind = sum((s) => s.a1 >= 5 && s.a2 >= 5 && !s.tuitionOk);
    const bothPaid = sum((s) => s.a1 >= 5 && s.a2 >= 5 && s.tuitionOk);

    // 3 · other debt, tuition current
    const debt = sum((s) => s.tuitionOk && s.debtor);
    const noDebt = sum((s) => s.tuitionOk && !s.debtor);

    // 4 · movable middle (passed 50–74% of first-term courses)
    const mid = (s) => s.pass1 >= 0.5 && s.pass1 < 0.75;
    const midAll = sum(mid);
    const midSch = sum((s) => mid(s) && s.scholar);
    const midNo = sum((s) => mid(s) && !s.scholar);

    // 5 · scholarship reach
    const old = S.filter((s) => s.age >= 25), young = S.filter((s) => s.age < 25);
    const men = S.filter((s) => s.male), women = S.filter((s) => !s.male);
    const oldSch = sum((s) => s.age >= 25 && s.scholar);
    const oldNo = sum((s) => s.age >= 25 && !s.scholar);
    const menNo = sum((s) => s.male && !s.scholar);

    // 6 · adult learners by section
    const oldDay = sum((s) => s.age >= 25 && !s.evening);
    const oldEve = sum((s) => s.age >= 25 && s.evening);

    return [
      {
        id: 'noshow', goals: ['retention'],
        title: 'Call every first-term no-show by week six',
        trigger: 'No assessment activity by mid-term',
        owner: 'Faculty · Academic advising',
        lead: `${num(noSit.n)} students enrolled in first-term courses and sat no assessments. ${noSit.dropouts === noSit.n ? 'Every one of them' : pct(noSit.dropRate, 0)} dropped out.`,
        bars: [bar('Sat no assessments', noSit), bar('Sat some, passed none', satNone), bar('Passed at least one course', passedSome)],
        evidence: `Together the first two groups are ${num(zero.n)} students and ${pct(zero.dropouts / all.dropouts, 0)} of all dropouts. They are visible weeks before final grades post.`,
        steps: [
          'At mid-term, faculty send a one-line report naming any student with no assessment activity.',
          'An advisor phones each student within five working days. Email alone does not count as contact.',
          'Offer three routes: a reduced load, a course change, or a formal leave with a return date.',
        ],
        track: ['No-shows contacted within five working days', 'Contacted students who register for term two'],
        baseline: `${num(zero.n - zero.dropouts)} of ${num(zero.n)} zero-pass students stayed or graduated in this cohort`,
        reach: zero,
      },
      {
        id: 'plan', goals: ['revenue', 'retention'],
        title: 'Offer a payment plan before a registration hold',
        trigger: 'Missed payment while passing at least half of courses',
        owner: 'Bursar · Financial aid',
        lead: `Among students who passed every first-term course, ${pct(allBehind.dropRate, 0)} of those behind on tuition dropped out, against ${pct(allPaid.dropRate, 0)} of those up to date.`,
        bars: [bar('Passed every course, behind on tuition', allBehind), bar('Passed every course, tuition up to date', allPaid)],
        evidence: `The gap holds for a full year: of students who passed five or more courses in both terms, ${pct(bothBehind.dropRate, 0)} of the ${num(bothBehind.n)} behind on tuition left, against ${pct(bothPaid.dropRate, 0)}. These students can do the work. Money is what stops them.`,
        steps: [
          'The bursar sends financial aid a weekly list of first missed payments.',
          'Match the list against grades. Students who are passing get an instalment-plan offer and an emergency-aid application within ten days.',
          'Suspend the registration hold while a plan is active and payments are being made.',
        ],
        track: ['Balance recovered through instalment plans', 'Re-enrolment of students on a plan'],
        baseline: `${pct(halfBehind.dropRate, 0)} of ${num(halfBehind.n)} passing-but-behind students dropped out`,
        reach: halfBehind,
      },
      {
        id: 'debt', goals: ['revenue'],
        title: 'Screen for other debt at registration',
        trigger: 'Tuition current, another balance outstanding',
        owner: 'Financial aid · Registrar',
        lead: `${num(debt.n)} students were up to date on tuition but carried other debt. ${pct(debt.dropRate, 0)} dropped out, against ${pct(noDebt.dropRate, 0)} of students with no debt.`,
        bars: [bar('Tuition current, other debt', debt), bar('Tuition current, no debt', noDebt)],
        evidence: 'A tuition-only check marks these students as fine. Their debt is the earliest money signal in the data, and it shows up before a tuition payment is missed.',
        steps: [
          'Add an outstanding-balance flag to the registration checklist.',
          'Book each flagged student a 15-minute financial-aid review before the term starts.',
          'Agree a repayment plan while the debt is small, before it reaches tuition.',
        ],
        track: ['Flagged students who later fall behind on tuition', 'Dropout rate of flagged students'],
        baseline: `${pct(debt.dropRate, 0)} dropout among students with debt and current tuition`,
        reach: debt,
      },
      {
        id: 'grant', goals: ['graduation', 'retention'],
        title: 'Fund completion grants for the movable middle',
        trigger: 'Passed 50–74% of first-term courses, no scholarship',
        owner: 'Financial aid · Student success',
        lead: `${num(midAll.n)} students passed between half and three quarters of their first-term courses. In that band, ${pct(midSch.dropRate, 0)} of scholarship holders dropped out, against ${pct(midNo.dropRate, 0)} of non-holders.`,
        bars: [bar('Middle band, no scholarship', midNo), bar('Middle band, scholarship', midSch)],
        evidence: 'These students are neither failing nor safe, and they are the group where support is linked to the largest difference in outcome. Scholarship holders may differ in other ways, so treat the gap as a reason to test, not as a guaranteed effect.',
        steps: [
          'When term-one grades post, list non-holders in the 50–74% band.',
          'Offer a small grant tied to one advisor meeting and tutoring in the courses they failed.',
          'Pay half at sign-up and half when term-two grades post.',
        ],
        track: ['Term-two pass rate of grant holders', 'Re-enrolment for year two against the band baseline'],
        baseline: `${pct(midNo.dropRate, 0)} dropout among ${num(midNo.n)} non-holders in the band`,
        reach: midNo,
      },
      {
        id: 'criteria', goals: ['graduation', 'retention'],
        title: 'Re-examine who scholarship rules leave out',
        trigger: 'Next award cycle',
        owner: 'Leadership · Financial aid',
        lead: `Only ${pct(share(old, (s) => s.scholar), 0)} of students aged 25 or older hold a scholarship, against ${pct(share(young, (s) => s.scholar), 0)} of younger students. Older holders drop out at ${pct(oldSch.dropRate, 0)}, non-holders at ${pct(oldNo.dropRate, 0)}.`,
        bars: [bar('Aged 25+, no scholarship', oldNo), bar('Aged 25+, scholarship', oldSch)],
        evidence: `Men hold scholarships at about half the rate of women (${pct(share(men, (s) => s.scholar), 0)} against ${pct(share(women, (s) => s.scholar), 0)}), and ${pct(menNo.dropRate, 0)} of men without one leave. The data cannot say whether these groups apply less or are awarded less, so the first step is an audit.`,
        steps: [
          'Audit rules that screen out returning or part-time students: age caps, full-time load, early deadlines.',
          'Publish application and award rates by age band and gender each cycle.',
          'Open a second application window for students admitted late.',
        ],
        track: ['Scholarship share by age band and by gender', 'Application rate of students aged 25+'],
        baseline: `${pct(share(old, (s) => s.scholar), 0)} of students aged 25+ hold a scholarship`,
        reach: oldNo,
      },
      {
        id: 'evening', goals: ['retention', 'graduation'],
        title: 'Give adult learners evening sections and after-hours services',
        trigger: 'Aged 25 or older in a daytime programme',
        owner: 'Academic affairs · Student services',
        lead: `Students aged 25 or older drop out at ${pct(oldDay.dropRate, 0)} in daytime programmes, against ${pct(oldEve.dropRate, 0)} in evening ones. ${pct(oldDay.n / old.length, 0)} of them are in daytime sections.`,
        bars: [bar('Aged 25+, daytime', oldDay), bar('Aged 25+, evening', oldEve)],
        evidence: 'The schedule is one of the few things here the university controls directly. Evening students may differ in other ways, so start with the largest daytime courses and compare.',
        steps: [
          'Add an evening or hybrid section to the daytime courses with the most students aged 25+.',
          'Keep advising and financial aid open after 6 pm two nights a week.',
          'Ask about work hours at registration, as an optional question, to plan sections.',
        ],
        track: ['Dropout rate of students aged 25+ by section type', 'After-hours appointments booked'],
        baseline: `${pct(oldDay.dropRate, 0)} daytime against ${pct(oldEve.dropRate, 0)} evening`,
        reach: oldDay,
      },
    ];
  }, []);
}

function loadPlan() {
  try {
    const p = JSON.parse(localStorage.getItem(STORE));
    if (p && Array.isArray(p.pins)) return p;
  } catch { /* fall through to defaults */ }
  return null;
}

function Bars({ bars }) {
  return <ul className="rx-bars">
    {bars.map((b, i) => <li key={b.label} className={i === 0 ? 'hi' : ''} style={{ '--w': `${Math.max(b.rate * 100, 1.5)}%` }}>
      <span className="rx-bar-l">{b.label}<small>n = {num(b.n)}</small></span>
      <span className="rx-bar-v">{pct(b.rate, 0)}</span>
    </li>)}
  </ul>;
}

function Sheet({ r, no, pinned, canPin, onPin }) {
  const [ref, visible] = useInView({ threshold: 0.05 });
  return <article ref={ref} className={visible ? 'rx-sheet sheet-entered' : 'rx-sheet'} aria-labelledby={`rx-${r.id}`}>
    <header className="rx-head">
      <span className="rx-no" aria-hidden="true">{String(no).padStart(2, '0')}</span>
      <div className="rx-titles">
        <p className="rx-goals">{r.goals.map((g) => GOALS[g]).join(' / ')}</p>
        <h3 id={`rx-${r.id}`}>{r.title}</h3>
      </div>
      <button type="button" className="rx-pin" aria-pressed={pinned} disabled={!pinned && !canPin} onClick={() => onPin(r.id)}
        title={!pinned && !canPin ? 'Unpin one of your top 3 first' : undefined}>
        {pinned ? 'In top 3' : 'Add to top 3'}
      </button>
    </header>

    <dl className="rx-facts">
      <div><dt>Trigger</dt><dd>{r.trigger}</dd></div>
      <div><dt>Owner</dt><dd>{r.owner}</dd></div>
      <div><dt>Students reached</dt><dd>{num(r.reach.n)} <small>({num(r.reach.dropouts)} dropped out)</small></dd></div>
    </dl>

    <div className="rx-cols">
      <section className="rx-col">
        <h4>Evidence</h4>
        <p className="rx-lead">{r.lead}</p>
        <Bars bars={r.bars} />
        <p className="rx-cap">Share who dropped out</p>
        <p>{r.evidence}</p>
      </section>
      <section className="rx-col">
        <h4>Action</h4>
        <ol className="rx-steps">{r.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      </section>
      <section className="rx-col">
        <h4>Track</h4>
        <ul className="rx-track">{r.track.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="rx-base"><b>Cohort baseline</b>{r.baseline}</p>
      </section>
    </div>
  </article>;
}

export default function Recommendations() {
  const recs = useRecs();
  const saved = useMemo(loadPlan, []);
  const [pins, setPins] = useState(saved?.pins ?? DEFAULT_PINS);
  const [view, setView] = useState('top');

  useEffect(() => {
    try { localStorage.setItem(STORE, JSON.stringify({ pins })); } catch { /* storage unavailable */ }
  }, [pins]);

  const togglePin = (id) => setPins((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 3 ? [...p, id] : p));
  const views = [['top', `Top 3`], ['all', 'All six'], ...Object.entries(GOALS)];
  const shown = recs.filter((r) => (view === 'top' ? pins.includes(r.id) : view === 'all' ? true : r.goals.includes(view)));

  return <Section id="act" kicker="09 · What to do" title="Recommendations"
    intro="Six steps for the administrative team, each with the evidence behind it, who acts and when, and the number that shows whether it is working. Figures use the full study cohort of 4,424 students, whatever filters are set above.">
    <div className="rx-wrap wide">
      <div className="rx-bar">
        <div className="rx-views" role="group" aria-label="Show recommendations">
          {views.map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>)}
        </div>
        {pins.join() !== DEFAULT_PINS.join() && <button type="button" className="rx-reset" onClick={() => setPins(DEFAULT_PINS)}>Reset top 3</button>}
      </div>

      {shown.length === 0
        ? <p className="rx-empty">Nothing is pinned yet. Switch to All six and add up to three recommendations to your top 3.</p>
        : <div className="rx-list">
          {shown.map((r) => <Sheet key={r.id} r={r} no={shown.indexOf(r) + 1} pinned={pins.includes(r.id)} canPin={pins.length < 3} onPin={togglePin} />)}
        </div>}

      <p className="rx-note">
        Students can appear in more than one group. The comparisons describe outcomes in this cohort.
      </p>
    </div>
  </Section>;
}
