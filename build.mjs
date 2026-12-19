// Static site generator for the RevenueCare Core RCM redesign.
// Run: node build.mjs  → writes index.html + one folder per page (clean URLs, relative links).
import { writeFileSync, mkdirSync } from 'node:fs';

const SITE = {
  name: 'RevenueCare Core RCM',
  email: 'info@revenuecarecorercm.com',
  support: 'support@revenuecarecorercm.com',
  phone: '(505) 510-0341',
  tel: 'tel:+15055100341',
  street: '1209 Mountain Road Pl NE, Ste R',
  city: 'Albuquerque, NM 87110',
  facebook: 'https://www.facebook.com/share/18GPPqfpFL/',
  linkedin: 'https://www.linkedin.com/company/revenuecare-core-rcm/',
};

/* ---------- icons (lucide, 1.5 stroke) ---------- */
const svg = (d, extra = '') => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
const ico = {
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  phone: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'),
  mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  pin: svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
  check: svg('<path d="M20 6 9 17l-5-5"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  file: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'),
  shield: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
  badge: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M15 9h2M15 13h2M6 16c.6-1.4 1.7-2 3-2s2.4.6 3 2"/>'),
  layers: svg('<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>'),
  undo: svg('<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>'),
  receipt: svg('<path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2z"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
};

/* ---------- data (all from revenuecarecorercm.com) ---------- */
const SERVICES = [
  { id: 'billing-coding', icon: 'file', short: 'Billing and coding', line: 'Prepare and submit claims with the right codes and documentation.',
    name: 'Medical billing and coding',
    points: ['Delivering accurate coding and clean claim submissions to support prompt and dependable reimbursements.', 'Lowering rejection rates and payment delays by applying best-practice coding standards.', 'Enhancing billing efficiency through well-organized and consistent processes.', 'Ensuring full compliance with regulatory guidelines and insurance policies.'] },
  { id: 'eligibility', icon: 'shield', short: 'Eligibility verification', line: 'Check coverage, benefits, and patient costs before the visit.',
    name: 'Insurance eligibility verification',
    points: ['Verifying patient insurance coverage and benefits prior to service delivery.', 'Confirming eligibility, co-pays, deductibles, and policy limitations to avoid billing issues.', 'Reducing claim denials by ensuring accurate and up-to-date insurance information.', 'Supporting smooth patient intake and efficient billing processes.'] },
  { id: 'credentialing', icon: 'badge', short: 'Provider credentialing', line: 'Track payer enrollment, applications, and renewals.',
    name: 'Provider credentialing',
    points: ['Managing the complete credentialing process to ensure providers are properly enrolled with insurance networks.', 'Verifying qualifications, licenses, and certifications to maintain compliance with industry standards.', 'Streamlining applications, renewals, and re-credentialing to avoid delays in provider participation.'],
    prices: [['Government payer', '$150'], ['Commercial payer', '$120']] },
  { id: 'claims-coordination', icon: 'layers', short: 'Claims coordination', line: 'Follow up on secondary and tertiary claims when more than one payer is involved.',
    name: 'Advanced claims coordination',
    points: ['Managing secondary and tertiary claims to ensure full reimbursement.', 'Submitting accurate claims after primary insurance processing.', 'Tracking and following up for timely payments.', 'Minimizing delays through efficient coordination of benefits.'] },
  { id: 'denials', icon: 'undo', short: 'Denial management', line: 'Find why claims were denied and prepare corrections or appeals.',
    name: 'Denial management',
    points: ['Identifying and analyzing claim denials to determine root causes and prevent recurrence.', 'Implementing corrective actions and resubmitting claims to maximize reimbursement recovery.', 'Reducing denial rates through proactive monitoring and improved billing practices.', 'Ensuring timely follow-up and resolution to maintain a healthy revenue cycle.'] },
  { id: 'patient-billing', icon: 'receipt', short: 'Patient billing', line: 'Manage statements, payment posting, and balance follow-up.',
    name: 'Patient billing and account follow-up',
    text: 'Managing patient billing and account follow-up involves generating accurate statements, verifying outstanding balances, and tracking payments. Our service ensures timely reminders, effective communication with patients, and streamlined collections, helping healthcare providers maintain steady cash flow while reducing errors and delays in account reconciliation.' },
];

// The five steps from the site's "How we handle your billing" graphic
const PATH = [
  ['Patient verification', 'Verified'],
  ['Clinical documentation', 'Documented'],
  ['Medical coding', 'Coded'],
  ['Claim submission', 'Submitted'],
  ['Payment processing', 'Posted'],
];

const TRUST = [
  ['Easy signup', 'Get started with your medical billing in minutes.'],
  ['Simple contracting', 'Clear terms and straightforward agreements.'],
  ['No hidden charges', 'Transparent pricing with no surprises.'],
  ['Accurate medical billing', 'Every claim coded correctly for faster reimbursements.'],
  ['Revenue management', 'End-to-end RCM support for your practice revenue.'],
  ['HIPAA-compliant and secure', 'Patient and financial data handled with full compliance.'],
  ['Dedicated support', 'A team ready to answer your questions and help.'],
];

const REASONS = [
  ['99% first-pass claim acceptance rate (FTPR)', 'to ensure claims are approved quickly with minimal rejections.'],
  ['Lower AR aging (60+ and 90+)', 'maintained according to MGMA industry standards for faster reimbursements.'],
  ['Maximum claim reimbursement', 'through accurate coding, claim review, and proactive denial management.'],
  ['Electronic claim and EFT setup', 'to enable faster claim submission and quicker payment deposits.'],
  ['HIPAA-certified billing specialists', 'ensuring secure, compliant, and confidential handling of patient data.'],
  ['Dedicated billing and audit team', 'to ensure accurate claim processing and prevent costly billing errors.'],
  ['Improved practice revenue and cash flow', 'by increasing collections, reducing administrative costs, and optimizing your revenue cycle.'],
];

const SOFTWARE = ['AdvancedMD', 'Allscripts', 'Alteer', 'Aprima', 'Avea Office', 'Bright Tree', 'CGM Web practice', 'ColloborateMD', 'DR Chrono', 'eClinical Works', 'eMds', 'Epic', 'Greenway', 'Healthfusion', 'Healthpac Pro+', 'Kareo', 'LightingMD', 'Lytec', 'MDLogic', 'Med2000', 'Medical Manager', 'Medisoft', 'Modernizing Medicine', 'Nextech', 'PPM', 'Practicemate', 'Raintree', 'RD Web acess', 'TotalMD', 'Valant IO', 'Centricity', 'EZ Derm', 'MDConnection', 'OfficeAlly', 'Wound Doc'];

const HOME_SPECIALTIES = ['Allergy & Asthma', 'Allopathic & Osteopathic', 'Ambulatory', 'Anesthesia', 'Bariatric Surgery', 'Behavioral Health', 'Cardiology', 'Cardiothoracic Surgery', 'Chiropractic', 'COVID', 'Dermatology', 'Diabetes & Metabolism', 'Diagnostic Services', 'Dietary Counselling', 'DME', 'EEG / EKG', 'Emergency Medicine (ER)', 'Endocrinology', 'Endovascular Surgery', 'ENT', 'Epigenetics', 'Family Practice', 'Foot Surgery', 'Gastroenterology', 'General Medicine', 'General Surgery / Robotic', 'Geriatric Medicine', 'Gynecology', 'Hand Surgery', 'HOPD', 'Hyperbaric Medicine', 'Immunology', 'Infectious Disease', 'Internal Medicine', 'Interventional Cardiology', 'Laparoscopic Surgery', 'Marriage & Family Therapist', 'Mental Health', 'Nephrology', 'Neurology', 'Nuclear Medicine', 'Nurse Practitioner', 'Obstetrics & Gynecology', 'Occupational Therapy', 'Ophthalmology', 'Optometrist', 'Orthopaedic Surgery', 'Orthopaedics', 'Osteopathic', 'Pain Management', 'Pathology', 'Pediatric Allergy & Immunology', 'Pediatrics', 'Physical Medicine', 'Physical Therapy', 'Plastic & Reconstructive Surgery', 'Podiatry', 'Psychiatry', 'Psychologist', 'Pulmonary & Sleep Medicine', 'Radiology', 'Rheumatology', 'Skin Cancer Specialist', 'Sleep Medicine', 'Speech, Language & Hearing Therapist', 'Sports Medicine', 'Surgical Technologist', 'Urgent Care', 'Urology', 'Vascular Surgery', 'Wound Care'];

const SPECIALTIES = ['Family Medicine', 'Internal Medicine', 'Geriatrics', 'Pediatrics', 'Cardiology', 'Interventional Cardiology', 'Cardiothoracic Surgery', 'Pulmonology', 'Critical Care Medicine', 'Neurology', 'Neurosurgery', 'Psychology', 'Behavioral Health', 'Addiction Medicine', 'Orthopedics', 'Physical Therapy', 'Rheumatology', 'Chiropractic Care', 'General Surgery', 'Bariatric Surgery', 'Plastic & Reconstructive Surgery', 'Urology', 'Trauma Surgery', 'Obstetrics', 'Gynecology', 'OB/GYN', 'Reproductive Endocrinology', 'Pediatric Cardiology', 'Ophthalmology', 'Neonatology', 'Pediatric Gastroenterology', 'Optometry', 'Audiology', 'Endocrinology', 'Gastroenterology', 'Nephrology', 'Infectious Disease', 'Radiology', 'Laboratory Medicine', 'Nuclear Medicine', 'Anesthesiology', 'Interventional Radiology'];

const FAQ = [
  ['What does revenue cycle management cover?', 'It follows the financial side of a visit: checking coverage, coding and submitting the claim, following up with the payer, and recording payments.'],
  ['Can you help with claims we’ve already submitted?', 'Yes. RevenueCare handles denial review and follow-up on outstanding claims. Ask about the unpaid balances or denials you want to address first.'],
  ['What should I bring to the first call?', 'Have your practice specialty, current billing setup, and top billing concerns handy. You don’t need to send patient details to ask about services.'],
];

/* ---------- parts ---------- */
const tag = n => `<span class="tag">${String(n).padStart(2, '0')}</span>`;
const NAV = [['', 'Home'], ['services/', 'Services'], ['specialties/', 'Specialties'], ['pricing/', 'Pricing'], ['additional/', 'Additional']];

const ctas = (primary = 'Book a free consultation') => `<div class="actions">
  <a class="btn btn-primary" href="@/contact/">${primary}</a>
  <a class="btn btn-ghost" href="${SITE.tel}">${ico.phone}Call ${SITE.phone}</a>
</div>`;

const header = route => `<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap head-row">
    <a class="brand" href="@/" aria-label="${SITE.name}, home"><img src="@/img/logo.png" alt="${SITE.name}" width="160" height="50"></a>
    <nav class="nav" id="nav" aria-label="Main">
      ${NAV.map(([r, t]) => `<a href="@/${r}"${r === route ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
      <a class="nav-phone num" href="${SITE.tel}">${ico.phone}${SITE.phone}</a>
      <a class="btn btn-primary btn-sm" href="@/contact/"${route === 'contact/' ? ' aria-current="page"' : ''}>Contact us</a>
    </nav>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav" aria-label="Menu">${ico.menu}${ico.close}</button>
  </div>
</header>`;

const band = (h = 'Let’s talk about your billing', p = 'Tell us where claims are getting stuck and what support your practice needs.', btn) => `<section class="band">
  <div class="wrap band-row">
    <div>
      <h2>${h}</h2>
      <p>${p}</p>
    </div>
    ${ctas(btn)}
  </div>
</section>`;

const footer = () => `<footer class="site-foot">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <img src="@/img/logo.png" alt="${SITE.name}" width="160" height="50" loading="lazy">
      <p>Medical billing and revenue cycle management for practices across the United States.</p>
      <div class="social"><a href="${SITE.facebook}" rel="noopener" target="_blank">Facebook</a><a href="${SITE.linkedin}" rel="noopener" target="_blank">LinkedIn</a></div>
    </div>
    <div>
      <h3>Pages</h3>
      <ul>${NAV.map(([r, t]) => `<li><a href="@/${r}">${t}</a></li>`).join('')}<li><a href="@/contact/">Contact us</a></li></ul>
    </div>
    <div>
      <h3>Services</h3>
      <ul>${SERVICES.map(s => `<li><a href="@/services/#${s.id}">${s.short}</a></li>`).join('')}</ul>
    </div>
    <div>
      <h3>Contact</h3>
      <ul class="foot-contact">
        <li>${ico.pin}<span>${SITE.street}<br>${SITE.city}</span></li>
        <li>${ico.phone}<a class="num" href="${SITE.tel}">${SITE.phone}</a></li>
        <li>${ico.mail}<a href="mailto:${SITE.email}">${SITE.email}</a></li>
      </ul>
    </div>
  </div>
  <div class="wrap foot-base">
    <span>© 2026 RevenueCare Core RCM. All rights reserved.</span>
    <span><a href="@/privacy-policy/">Privacy policy</a><a href="@/terms-and-conditions/">Terms and conditions</a></span>
  </div>
</footer>`;

const layout = ({ route, title, desc, body }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="icon" href="@/img/mark.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Public+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="@/styles.css">
</head>
<body>
${header(route)}
<main id="main">
${body}
</main>
${footer()}
<script src="@/script.js" defer></script>
</body>
</html>
`;

const phead = (eyebrow, h, p, extra = '') => `<section class="phead">
  <div class="wrap">
    <p class="eyebrow">${eyebrow}</p>
    <h1>${h}</h1>
    ${p ? `<p class="lead">${p}</p>` : ''}
    ${extra}
  </div>
</section>`;

// The moment: an example claim moving through the five real steps
const claimSlip = (done = 4) => `<figure class="slip" aria-label="Example claim moving through the five billing steps">
  <div class="slip-head">
    <div><span class="muted">Claim</span><strong>Example, family medicine</strong></div>
    <span class="slip-status"><i></i>In progress</span>
  </div>
  <dl class="slip-meta">
    <div><dt>Payer</dt><dd>Commercial</dd></div>
    <div><dt>Form</dt><dd class="mono">CMS-1500</dd></div>
    <div><dt>Coverage</dt><dd>Checked before visit</dd></div>
  </dl>
  <ol class="slip-path">
    ${PATH.map(([step, state], i) => `<li class="${i < done ? 'done' : i === done ? 'now' : ''}">${tag(i + 1)}<span>${step}</span><em>${i < done ? ico.check + state : i === done ? 'Next' : ''}</em></li>`).join('')}
  </ol>
  <figcaption>Illustration of the claim path. Not patient data.</figcaption>
</figure>`;

const pages = {};

/* ---------- home ---------- */
pages[''] = layout({
  route: '', title: 'RevenueCare Core RCM | Medical billing and RCM services',
  desc: 'Medical billing, coding, credentialing and denial follow-up for healthcare providers across the United States, from Albuquerque, New Mexico.',
  body: `<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-text">
      <p class="eyebrow">Medical billing and RCM</p>
      <h1>Less time chasing claims.<br> More time for care</h1>
      <p class="lead">RevenueCare Core RCM handles medical billing, coding, credentialing, and denial follow-up for healthcare providers across the United States.</p>
      ${ctas()}
    </div>
    ${claimSlip(3)}
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head">
      <p class="eyebrow">Services</p>
      <h2>Support for the whole revenue cycle</h2>
      <p>From checking coverage before a visit to following up after a claim, get help at the steps that slow your practice down.</p>
    </div>
    <ul class="svc-list">
      ${SERVICES.map(s => `<li><a href="@/services/#${s.id}">${ico[s.icon]}<span><strong>${s.short}</strong><span>${s.line}</span></span>${ico.arrow}</a></li>`).join('')}
    </ul>
  </div>
</section>

<section class="tint">
  <div class="wrap split">
    <div class="sec-head">
      <p class="eyebrow">How we work</p>
      <h2>Know what happens after each claim</h2>
      <p>Follow the steps from checking coverage to posting the final payment.</p>
    </div>
    <ol class="steps">
      <li>${tag(1)}<div><h3>Verify before the visit</h3><p>Confirm coverage and benefits so your team knows what to expect before it provides care.</p></div></li>
      <li>${tag(2)}<div><h3>Code and submit</h3><p>Prepare the claim and send it with the documentation the payer needs.</p></div></li>
      <li>${tag(3)}<div><h3>Follow up and post payments</h3><p>Track open payer balances, work denials, and record payments when they arrive.</p></div></li>
    </ol>
  </div>
</section>

<section>
  <div class="wrap split">
    <div class="sec-head">
      <p class="eyebrow">Pricing</p>
      <h2>Find out what billing support would cost</h2>
      <p>Tell us about your practice and which parts of billing you want help with. We can discuss scope and pricing during your consultation.</p>
      <a class="link" href="@/pricing/">See pricing ${ico.arrow}</a>
    </div>
    <div class="ledger">
      <div class="ledger-row big"><span>Outsourced medical billing<small>Published starting rate</small></span><strong class="num">3.99%</strong></div>
      <div class="ledger-row"><span>Credentialing, government payer</span><strong class="num">$150</strong></div>
      <div class="ledger-row"><span>Credentialing, commercial payer</span><strong class="num">$120</strong></div>
      <a class="ledger-foot" href="@/additional/">What the 3.99% includes ${ico.arrow}</a>
    </div>
  </div>
</section>

<section class="tint">
  <div class="wrap split">
    <div class="sec-head">
      <p class="eyebrow">Why RevenueCare</p>
      <h2>One team to follow the claim through</h2>
      <p>RevenueCare Core RCM is based in Albuquerque, New Mexico, and supports healthcare providers nationwide.</p>
    </div>
    <ul class="points">
      <li><h3>Billing and audit support</h3><p>A dedicated team can help catch issues before they turn into repeated denials.</p></li>
      <li><h3>Follow-up after submission</h3><p>We track payer responses and help address denials and unpaid balances.</p></li>
      <li><h3>Day-to-day support</h3><p>Get help with eligibility, credentialing, coding, and billing from the same partner.</p></li>
    </ul>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head">
      <p class="eyebrow">Coverage</p>
      <h2>The systems you use. The specialties you serve</h2>
      <p>Our billing team works inside the platforms practices already run, and across the full range of specialties we support.</p>
    </div>
    <div class="cover">
      <div>
        <h3>Billing software <span class="count num">${SOFTWARE.length} platforms</span></h3>
        <ul class="cols cols-sw">${SOFTWARE.map(s => `<li>${s}</li>`).join('')}</ul>
      </div>
      <details class="more" id="coverage-list">
        <summary><h3>Specialties <span class="count num">${HOME_SPECIALTIES.length} specialties</span></h3><span class="more-btn">${ico.plus}<span class="o">Show all</span><span class="c">Show less</span></span></summary>
        <ul class="cols">${HOME_SPECIALTIES.map(s => `<li>${s}</li>`).join('')}</ul>
      </details>
    </div>
  </div>
</section>

<section class="tint">
  <div class="wrap split">
    <div class="sec-head">
      <p class="eyebrow">Common questions</p>
      <h2>Before your first call</h2>
    </div>
    <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}${ico.plus}</summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>
${band()}`,
});

/* ---------- services ---------- */
pages['services/'] = layout({
  route: 'services/', title: 'Services | RevenueCare Core RCM',
  desc: 'Medical billing and coding, eligibility verification, provider credentialing, claims coordination, denial management and patient billing.',
  body: `${phead('Services', 'Medical billing and RCM services', 'At RevenueCare Core RCM, we specialize in medical billing and revenue cycle management services that help healthcare providers optimize their financial performance. From accurate claim submissions to proactive denial management, our solutions are designed to improve cash flow, reduce administrative workload, and support efficient practice growth.', ctas())}
<section class="flush">
  <div class="wrap">
    <nav class="jump" aria-label="Services on this page">${SERVICES.map(s => `<a href="#${s.id}">${s.short}</a>`).join('')}</nav>
    <div class="svc-detail">
      ${SERVICES.map((s, i) => `<article id="${s.id}">
        <div class="svc-title">${tag(i + 1)}<h2>${s.name}</h2></div>
        <div class="svc-body">
          ${s.text ? `<p>${s.text}</p>` : `<ul class="ticks">${s.points.map(p => `<li>${ico.check}<span>${p}</span></li>`).join('')}</ul>`}
          ${s.prices ? `<div class="ledger small">${s.prices.map(([k, v]) => `<div class="ledger-row"><span>${k}</span><strong class="num">${v}</strong></div>`).join('')}</div>` : ''}
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="tint">
  <div class="wrap split">
    <div class="sec-head">
      <p class="eyebrow">The process</p>
      <h2>How we handle your billing</h2>
      <p>Every claim moves through the same five steps, from checking the patient’s coverage to posting the payment.</p>
    </div>
    ${claimSlip(5)}
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head">
      <p class="eyebrow">Why RevenueCare</p>
      <h2>Why clients trust RevenueCare Core RCM</h2>
      <p>Our billing team works inside the systems practices already run, with clear terms and no hidden charges.</p>
    </div>
    <ul class="grid-points">${TRUST.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>
  </div>
</section>
${band('Let us take the stress out of your revenue cycle', 'Simplifying your billing process to maximize revenue and minimize delays.', 'Request a consultation')}`,
});

/* ---------- specialties ---------- */
pages['specialties/'] = layout({
  route: 'specialties/', title: 'Specialties | RevenueCare Core RCM',
  desc: 'Specialty-based billing and RCM services for family medicine, cardiology, behavioral health, orthopedics, OB/GYN, radiology and more.',
  body: `${phead('Specialties', 'Specialty-based billing and RCM services', 'RevenueCare Core RCM works with diverse medical specialties, delivering precise billing, compliant coding, credentialing, and dependable administrative support customized to the needs of every healthcare organization.', ctas())}
<section class="flush">
  <div class="wrap">
    <div class="sec-head row-head">
      <h2>Our specialized services</h2>
      <span class="count num">${SPECIALTIES.length} specialties</span>
    </div>
    <ul class="spec-grid">${SPECIALTIES.map((s, i) => `<li><span class="mono muted">${String(i + 1).padStart(2, '0')}</span>${s}</li>`).join('')}</ul>
    <p class="note">Don’t see your specialty? We also support the <a class="link-inline" href="@/#coverage-list">${HOME_SPECIALTIES.length} specialties listed on our home page</a>, or <a class="link-inline" href="@/contact/">ask us directly</a>.</p>
  </div>
</section>
${band('Let us take the stress out of your revenue cycle', 'Simplifying your billing process to maximize revenue and minimize delays.', 'Request a consultation')}`,
});

/* ---------- pricing ---------- */
const field = (label, name, type = 'text', req = false, ac = '') => `<label><span>${label}${req ? '' : ' <span class="muted">(optional)</span>'}</span><input name="${label}" type="${type}"${req ? ' required' : ''}${ac ? ` autocomplete="${ac}"` : ''}></label>`;
pages['pricing/'] = layout({
  route: 'pricing/', title: 'Pricing | RevenueCare Core RCM',
  desc: 'Medical billing from 3.99%, credentialing from $120 per commercial payer. Share your practice details for a pricing plan.',
  body: `${phead('Pricing', 'Pricing for your practice', 'Share a few details about your practice and we’ll send pricing that fits the services you need.')}
<section class="flush">
  <div class="wrap split form-split">
    <div>
      <h2 class="h3">Published rates</h2>
      <div class="ledger">
        <div class="ledger-row big"><span>Outsourced medical billing<small>Starting rate</small></span><strong class="num">3.99%</strong></div>
        <div class="ledger-row"><span>Credentialing, government payer</span><strong class="num">$150</strong></div>
        <div class="ledger-row"><span>Credentialing, commercial payer</span><strong class="num">$120</strong></div>
        <a class="ledger-foot" href="@/additional/">What the 3.99% includes ${ico.arrow}</a>
      </div>
      <p class="note">Final pricing depends on your specialty, claim volume and the services you choose. We go through scope during your consultation.</p>
    </div>
    <form class="form" data-mailto="${SITE.email}" data-subject="Pricing enquiry from the website">
      <h2 class="h3">Pricing enquiry</h2>
      <p>Fill in your details and we’ll reply with our pricing plans.</p>
      <div class="row">${field('Full name', 'name', 'text', true, 'name')}${field('Practice name', 'practice', 'text', false, 'organization')}</div>
      <div class="row">${field('Email', 'email', 'email', true, 'email')}${field('Phone', 'phone', 'tel', false, 'tel')}</div>
      <label>Message<textarea name="Message" required placeholder="Specialty, monthly claim volume, services you need"></textarea></label>
      <button class="btn btn-primary" type="submit">Send enquiry</button>
      <p class="form-note">This opens your email app with the message ready to send.</p>
    </form>
  </div>
</section>
${band('Let us take the stress out of your revenue cycle', 'Simplifying your billing process to maximize revenue and minimize delays.', 'Request a consultation')}`,
});

/* ---------- additional ---------- */
pages['additional/'] = layout({
  route: 'additional/', title: 'Outsource medical billing from 3.99% | RevenueCare Core RCM',
  desc: 'Outsource medical billing services starting at 3.99%. First-pass claim acceptance, lower AR aging, EFT setup and a dedicated billing and audit team.',
  body: `${phead('Additional', 'Outsource medical billing services starting at 3.99%', 'Boost your practice revenue with expert RCM solutions.', ctas())}
<section class="flush">
  <div class="wrap">
    <div class="sec-head">
      <h2>Why healthcare providers choose our medical billing services</h2>
    </div>
    <ol class="reasons">${REASONS.map(([h, p], i) => `<li>${tag(i + 1)}<div><h3>${h}</h3><p>${p}</p></div></li>`).join('')}</ol>
  </div>
</section>
<section class="tint">
  <div class="wrap split media-split">
    <picture class="photo"><source srcset="@/img/team.webp" type="image/webp"><img src="@/img/team.jpg" alt="Medical billing team meeting with a healthcare practice" width="1100" height="733" loading="lazy"></picture>
    <div class="sec-head">
      <h2>Take the stress out of medical billing</h2>
      <p>Let RevenueCare Core RCM manage your billing so you can focus on patient care. Our experts ensure accurate claims, faster reimbursements, and smoother revenue cycle management.</p>
      <a class="btn btn-primary" href="@/contact/">Streamline your billing</a>
    </div>
  </div>
</section>
${band('Let us take the stress out of your revenue cycle', 'Simplifying your billing process to maximize revenue and minimize delays.', 'Request a consultation')}`,
});

/* ---------- contact ---------- */
pages['contact/'] = layout({
  route: 'contact/', title: 'Contact us | RevenueCare Core RCM',
  desc: 'Contact RevenueCare Core RCM in Albuquerque, NM. Call (505) 510-0341 or email info@revenuecarecorercm.com.',
  body: `${phead('Contact us', 'Let’s simplify your revenue cycle', 'Our experts at RevenueCare Core RCM are ready to help you boost collections and streamline your billing process. Contact us today to discover efficient, transparent, and specialty-focused RCM solutions for your practice. We’ll respond promptly and support you every step of the way.')}
<section class="flush">
  <div class="wrap split form-split">
    <div>
      <h2 class="h3">Reach us directly</h2>
      <ul class="c-list">
        <li>${ico.phone}<span><small>Phone</small><a class="num" href="${SITE.tel}">${SITE.phone}</a></span></li>
        <li>${ico.mail}<span><small>Email</small><a href="mailto:${SITE.email}">${SITE.email}</a></span></li>
        <li>${ico.pin}<span><small>Office</small>${SITE.street}<br>${SITE.city}</span></li>
      </ul>
      <div class="social"><a href="${SITE.facebook}" rel="noopener" target="_blank">Facebook</a><a href="${SITE.linkedin}" rel="noopener" target="_blank">LinkedIn</a></div>
    </div>
    <form class="form" data-mailto="${SITE.email}" data-subject="Consultation request from the website">
      <h2 class="h3">Let’s get in touch</h2>
      <p>Fill in the form and we’ll get back to you.</p>
      <div class="row">${field('Full name', 'name', 'text', true, 'name')}${field('Email', 'email', 'email', true, 'email')}</div>
      <div class="row">${field('Phone', 'phone', 'tel', false, 'tel')}${field('Company name', 'company', 'text', false, 'organization')}</div>
      <label>Message<textarea name="Message" required></textarea></label>
      <label class="consent"><input type="checkbox" name="SMS consent" value="Yes, I agree to receive text messages"><span>I agree to receive text messages from RevenueCare Core RCM, including service updates, follow-ups, appointment coordination, and customer support. Message frequency may vary. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is not required to purchase any services. See our <a href="@/privacy-policy/">privacy policy</a> and <a href="@/terms-and-conditions/">terms and conditions</a>.</span></label>
      <button class="btn btn-primary" type="submit">Send message</button>
      <p class="form-note">This opens your email app with the message ready to send.</p>
    </form>
  </div>
</section>`,
});

/* ---------- legal ---------- */
const legal = (route, title, h1, date, intro, sections) => {
  pages[route] = layout({
    route, title: `${title} | RevenueCare Core RCM`, desc: `${h1} for RevenueCare Core RCM.`,
    body: `${phead('Legal', h1, `Effective date: ${date}`)}
<section class="flush">
  <div class="wrap prose">
    ${intro ? `<p>${intro}</p>` : ''}
    ${sections.map(([h, b]) => `<h2>${h}</h2>${b}`).join('\n    ')}
  </div>
</section>`,
  });
};
const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const mail = e => `<a href="mailto:${e}">${e}</a>`;
const site = '<a href="https://www.revenuecarecorercm.com">www.revenuecarecorercm.com</a>';

legal('privacy-policy/', 'Privacy policy', 'SMS privacy policy', 'April 10, 2026',
  'RevenueCare Core RCM (“we,” “us,” or “our”) is committed to protecting your privacy. This SMS Privacy Policy explains how we collect, use, and safeguard your information when you engage with our SMS communication services.',
  [
    ['Information we collect', `<p>When you interact with our SMS services, we collect the following information:</p>${ul(['Your mobile phone number', 'Message content you send or receive', 'Any contact details you voluntarily provide', 'Communication preferences and interaction history'])}`],
    ['How we use your information', `<p>We use your information to:</p>${ul(['Respond to your inquiries and provide customer support', 'Send service-related updates, follow-ups, and notifications', 'Communicate regarding medical billing and credentialing services', 'Improve our communication processes and service quality'])}`],
    ['Consent to receive SMS messages', '<p>By providing your phone number through our website, forms, or direct communication, you consent to receive SMS messages from RevenueCare Core RCM. Consent is not required to purchase any service. Message frequency may vary. Standard message and data rates may apply.</p>'],
    ['Opt-in methods', `<p>Consent is obtained before sending any SMS messages, by:</p>${ul(['Filling out forms on our website', 'Providing your number during communication', 'Requesting information about our services'])}`],
    ['Opt-out instructions', '<p>You can opt out of receiving SMS messages at any time by replying STOP to any message. After opting out, you will no longer receive SMS communications unless you re-subscribe.</p>'],
    ['Help and support', `<p>If you need assistance, you can reply HELP to any message or contact us at ${mail(SITE.support)} or ${site}.</p>`],
    ['Data sharing and disclosure', '<p>No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. All other categories exclude text messaging originator opt-in data and consent; this information will not be shared with any third parties.</p>'],
    ['Data security', '<p>We implement appropriate technical and organizational measures to protect your personal information. However, no system is completely secure, and we cannot guarantee absolute security.</p>'],
    ['Data retention', '<p>We retain your information only for as long as necessary to provide our services and comply with legal obligations.</p>'],
    ['User responsibilities', '<p>You are responsible for providing accurate contact information and notifying us if your phone number changes.</p>'],
    ['Eligibility', '<p>Our SMS services are intended for individuals who are at least 18 years old. By using our service, you confirm that you meet this requirement.</p>'],
    ['Changes to this policy', '<p>We may update this SMS Privacy Policy from time to time. Any changes will be posted on this page, and continued use of our services means you accept those updates.</p>'],
    ['Contact information', `<p>If you have any questions or concerns about this policy, you may contact us at ${mail(SITE.email)}, ${site}, or <a href="${SITE.tel}">${SITE.phone}</a>.</p>`],
  ]);

legal('terms-and-conditions/', 'Terms and conditions', 'SMS terms and conditions', 'April 4, 2026',
  'These SMS Terms and Conditions (“Agreement”) govern your use of text messaging services provided by RevenueCare Core RCM (“we,” “us,” or “our”). By opting in to receive SMS communications, you agree to the terms outlined below.',
  [
    ['Purpose of SMS communication', '<p>We use SMS messaging to communicate with healthcare providers, clients, and individuals who request information about our services, including medical billing, credentialing, and revenue cycle management. Messages may include responses to inquiries, service updates, follow-ups, and scheduling coordination. All messages are strictly related to service updates, inquiries, and client communication. We do not send unsolicited marketing messages.</p>'],
    ['Consent to receive messages', '<p>By providing your phone number through our website, forms, or direct communication, you consent to receive SMS messages from RevenueCare Core RCM. Consent is not a condition of purchase. Message frequency may vary depending on your interaction with our services. Standard message and data rates may apply.</p>'],
    ['Opt-out instructions', '<p>You may opt out of SMS communications at any time by replying STOP to any message. Once you opt out, you will no longer receive SMS messages from us unless you re-subscribe.</p>'],
    ['Help and support', `<p>If you need assistance, you can reply HELP to any message or contact us directly at ${mail(SITE.support)} or ${site}.</p>`],
    ['Data privacy and use', '<p>We respect your privacy. Your personal information will not be sold, rented, or shared with third parties for marketing purposes. Information collected is used solely for communication related to our services and business operations.</p>'],
    ['Message delivery', '<p>We do not guarantee that messages will be delivered without delay or interruption. Delivery may be affected by your mobile carrier or network conditions.</p>'],
    ['User responsibilities', '<p>You agree to provide accurate contact information and confirm that you are the authorized user of the phone number provided. You agree to notify us if your number changes.</p>'],
    ['Eligibility', '<p>By using our SMS services, you confirm that you are at least 18 years of age and have a mobile device capable of receiving text messages.</p>'],
    ['Changes to terms', '<p>We reserve the right to update or modify these Terms at any time. Continued use of our SMS services after changes are made constitutes your acceptance of those changes.</p>'],
    ['Contact information', `<p>If you have any questions regarding these Terms, please contact us at ${mail(SITE.support)}, ${site}, or <a href="${SITE.tel}">${SITE.phone}</a>.</p>`],
  ]);

/* ---------- write ---------- */
for (const [route, html] of Object.entries(pages)) {
  const depth = route.split('/').filter(Boolean).length;
  const R = depth ? '../'.repeat(depth) : './';
  const out = html.replace(/(href|src|srcset)="@\/([^"]*)"/g, (m, a, p) => `${a}="${R}${p}"`);
  if (out.includes('"@/')) throw new Error('Unresolved link in ' + route);
  if (route) mkdirSync(new URL(route, import.meta.url), { recursive: true });
  writeFileSync(new URL(route + 'index.html', import.meta.url), out);
}
console.log(`Built ${Object.keys(pages).length} pages: ${Object.keys(pages).map(r => '/' + r).join(', ')}`);
