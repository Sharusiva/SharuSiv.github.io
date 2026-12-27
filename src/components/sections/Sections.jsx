import { useState } from 'react';

import { education, experiences, projects } from '../../constants';
import { competitions, leadership, profile, skillGroups } from '../../constants/profile';
import ContactForm from './ContactForm';

const External = ({ href, children, className = 'link' }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
    {children}
  </a>
);

// ---------------------------------------------------------------------------
export const About = ({ onStart }) => (
  <div>
    <h1 className="font-display text-[44px] sm:text-[56px] font-medium leading-[0.98] tracking-tightest text-charcoal">
      Sharujan
      <br />
      Sivanandam
    </h1>
    <p className="mt-5 text-[17px] leading-snug text-charcoal-800">{profile.title}</p>
    <p className="mt-6 body-copy">{profile.intro}</p>
    {profile.about.map((p) => (
      <p key={p.slice(0, 20)} className="mt-4 body-copy">
        {p}
      </p>
    ))}
    {(onStart || profile.resume) && (
    <div className="mt-8 flex flex-wrap gap-2">
      {onStart && (
        <button type="button" onClick={onStart} className="btn-solid">
          Start the drive <span aria-hidden="true">↓</span>
        </button>
      )}
      {profile.resume && (
        <a href={profile.resume} className="btn-line" target="_blank" rel="noopener noreferrer">
          Resume
        </a>
      )}
    </div>
    )}
  </div>
);

// ---------------------------------------------------------------------------
export const Education = () => (
  <div>
    <h3 className="font-display text-[22px] font-medium leading-tight tracking-[-0.02em] text-charcoal">
      {education.degree}
    </h3>
    <p className="mt-1 text-[15px] text-charcoal-700">{education.school}</p>
    <p className="meta mt-8">Relevant coursework</p>
    <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 text-[14px] text-charcoal-800">
      {education.coursework.map((c) => (
        <li key={c} className="border-t border-charcoal/10 py-2">
          {c}
        </li>
      ))}
    </ul>
  </div>
);

// ---------------------------------------------------------------------------
const Role = ({ role, open, onToggle }) => (
  <li className="border-t border-charcoal/10 py-5 first:border-t-0 first:pt-0">
    <p className="meta">{role.date}</p>
    <h3 className="h-item mt-1.5">{role.title}</h3>
    <p className="text-[14px] text-charcoal-700">{role.company_name}</p>
    <p className="mt-0.5 text-[13px] text-charcoal-500">{role.meta}</p>
    {open && (
      <ul className="mt-3 space-y-2">
        {role.points.map((p) => (
          <li key={p} className="relative pl-4 text-[14px] leading-relaxed text-charcoal-700">
            <span className="absolute left-0 top-[0.62em] h-px w-2 bg-terracotta" aria-hidden="true" />
            {p}
          </li>
        ))}
      </ul>
    )}
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="mt-3 font-mono text-[11px] uppercase tracking-label text-terracotta-deep hover:text-charcoal"
    >
      {open ? 'Hide details' : 'Show details'}
    </button>
  </li>
);

export const Experience = ({ expandAll = false }) => {
  const [open, setOpen] = useState(() => new Set(expandAll ? experiences.map((_, i) => i) : [0]));
  const toggle = (i) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });
  return (
    <ol>
      {experiences.map((role, i) => (
        <Role key={`${role.title}${role.date}`} role={role} open={open.has(i)} onToggle={() => toggle(i)} />
      ))}
    </ol>
  );
};

// ---------------------------------------------------------------------------
const Project = ({ p, open, onToggle }) => (
  <li className="border-t border-charcoal/10 first:border-t-0">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="group flex w-full items-baseline justify-between gap-4 py-4 text-left"
    >
      <span>
        <span className="h-item block group-hover:text-terracotta-deep">{p.name}</span>
        {p.award && <span className="mt-0.5 block text-[13px] text-charcoal-600">{p.award}</span>}
      </span>
      <span className="font-mono text-[13px] text-charcoal-500" aria-hidden="true">
        {open ? '−' : '+'}
      </span>
    </button>
    {open && (
      <div className="pb-5">
        {p.image && <img src={p.image} alt={`${p.name} screenshot`} className="mb-4 w-full border border-charcoal/10" />}
        <p className="text-[14px] leading-relaxed text-charcoal-700">{p.description}</p>
        {p.challenges && (
          <>
            <p className="meta mt-4">Challenges and solutions</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-charcoal-700">{p.challenges}</p>
          </>
        )}
        <p className="mt-3 font-mono text-[12px] text-charcoal-600">{p.tags.join(' · ')}</p>
        {(p.link || p.repo) && (
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
            {p.link && <External href={p.link}>{p.linkText || 'Live demo'} ↗</External>}
            {p.repo && <External href={p.repo}>Source on GitHub ↗</External>}
          </p>
        )}
      </div>
    )}
  </li>
);

export const Projects = () => {
  const [open, setOpen] = useState(0);
  return (
    <ul>
      {projects.map((p, i) => (
        <Project key={p.name} p={p} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
      ))}
    </ul>
  );
};

// ---------------------------------------------------------------------------
export const Skills = () => (
  <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
    {skillGroups.map((g) => (
      <div key={g.name} className="border-t border-charcoal/10 py-4">
        <dt className="meta">{g.name}</dt>
        <dd className="mt-2 text-[14px] leading-relaxed text-charcoal-800">{g.items.join(', ')}</dd>
      </div>
    ))}
  </dl>
);

// ---------------------------------------------------------------------------
export const Leadership = () => (
  <div>
    <ul>
      {leadership.map((l) => (
        <li key={l.title} className="border-t border-charcoal/10 py-4 first:border-t-0 first:pt-0">
          <p className="meta">{l.date}</p>
          <h3 className="h-item mt-1.5">{l.title}</h3>
          <p className="text-[13px] text-charcoal-600">{l.org}</p>
          <p className="mt-2 text-[14px] leading-relaxed text-charcoal-700">{l.text}</p>
        </li>
      ))}
    </ul>
    <p className="meta mt-6">Competitions</p>
    <ul className="mt-2">
      {competitions.map((c) => (
        <li key={c.title} className="border-t border-charcoal/10 py-3">
          <p className="text-[15px] font-medium text-charcoal">
            {c.title} <span className="font-normal text-charcoal-600">· {c.event}</span>
          </p>
          <p className="mt-1 text-[14px] leading-relaxed text-charcoal-700">{c.text}</p>
        </li>
      ))}
    </ul>
  </div>
);

// ---------------------------------------------------------------------------
export const Contact = () => (
  <div>
    <p className="body-copy">
      I&apos;m open to software engineering roles and happy to talk about production systems, full-stack work or applied AI.
    </p>
    <dl className="mt-6 text-[14px]">
      {[
        ['Email', <a key="e" className="link" href={`mailto:${profile.email}`}>{profile.email}</a>],
        ['LinkedIn', <External key="l" href={profile.linkedin}>sharujan-sivanandam ↗</External>],
        ['GitHub', <External key="g" href={profile.github}>SharuSiva ↗</External>],
        profile.resume && ['Resume', <External key="r" href={profile.resume}>View resume ↗</External>],
      ].filter(Boolean).map(([k, v]) => (
        <div key={k} className="flex items-baseline gap-4 border-t border-charcoal/10 py-2.5">
          <dt className="meta w-20 shrink-0">{k}</dt>
          <dd className="min-w-0 break-words">{v}</dd>
        </div>
      ))}
    </dl>
    <p className="meta mt-8">Send a message</p>
    <ContactForm />
  </div>
);

export const SECTIONS = { about: About, education: Education, experience: Experience, projects: Projects, skills: Skills, leadership: Leadership, contact: Contact };
