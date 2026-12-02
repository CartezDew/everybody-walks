import { useLayoutEffect, useRef, useState } from 'react';


export default function ExplorerNav({ items, go, hasData }) {
  const [expanded, setExpanded] = useState(() => window.innerWidth > 1000);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [current, setCurrent] = useState('overview');
  const toggle = useRef(null);
  const enabled = id => hasData || ['overview','demographics','insights','act','methods'].includes(id);

  useLayoutEffect(() => {
    const filter = document.querySelector('.filterbar');
    const header = document.querySelector('.topbar');
    const root = document.documentElement;
    let frame;
    function measure() {
      const top = header.offsetHeight + filter.offsetHeight;
      root.style.setProperty('--explorer-top', top+'px');
      const sections = items.map(([id]) => document.getElementById(id)).filter(Boolean);
      const line = top + (window.innerWidth <= 820 ? 68 : 24);
      setCurrent((sections.filter(el => el.getBoundingClientRect().top <= line).pop() || sections[0])?.id || 'overview');
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(filter);
    observer.observe(header);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
      cancelAnimationFrame(frame);
      root.style.removeProperty('--explorer-top');
    };
  }, [items, hasData]);

  function navigate(id) {
    setMobileOpen(false);
    go(id);
    if (window.innerWidth <= 820) toggle.current?.focus({preventScroll:true});
  }
  const currentLabel = items.find(([id]) => id === current)?.[1];
  return <nav className={'section-rail'+(expanded?' expanded':'')+(mobileOpen?' mobile-open':'')} aria-label="Evidence sections"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setMobileOpen(false); }}
    onKeyDown={event => { if(event.key === 'Escape' && mobileOpen) {setMobileOpen(false);toggle.current.focus();} }}>
    <button className="rail-toggle desktop-toggle" aria-expanded={expanded} aria-controls="evidence-links"
      title={expanded?'Collapse navigation':'Expand navigation'} aria-label={expanded?'Collapse navigation':'Expand navigation'} onClick={()=>setExpanded(!expanded)}>
      <span className="rail-title">Contents</span><i className="rail-chev" aria-hidden="true">{expanded ? '‹' : '›'}</i>
    </button>
    <button ref={toggle} className="rail-toggle mobile-toggle" aria-expanded={mobileOpen} aria-controls="evidence-links" onClick={()=>setMobileOpen(!mobileOpen)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg>Sections <b>{currentLabel}</b><i aria-hidden="true">⌄</i>
    </button>
    <div id="evidence-links" className="rail-links">{items.map(([id,label])=><button key={id} aria-label={label} title={label} disabled={!enabled(id)}
      aria-current={current===id?'location':undefined} onClick={()=>navigate(id)}>
      <i className="rail-no" aria-hidden="true">{String(items.findIndex(([x]) => x === id) + 1).padStart(2, '0')}</i><span>{label}</span>
    </button>)}</div>
  </nav>;
}
