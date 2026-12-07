'use strict';

const packages = [
  {
    id: 'principal',
    title: 'Principal production sponsor',
    shortTitle: 'Principal sponsor',
    contribution: '£5,000',
    summary: 'Prominent acknowledgement, campaign visibility, ten premiere invitations and a hosted production visit.',
    benefits: {
      credit: 'Prominent acknowledgement',
      campaign: 'Prominent campaign visibility',
      invitations: '10 invitations',
      visit: 'Hosted production visit',
      practical: null,
    },
  },
  {
    id: 'production-partner',
    title: 'Production partner',
    shortTitle: 'Production partner',
    contribution: '£2,000',
    summary: 'A production credit, publicity acknowledgement and six premiere invitations.',
    benefits: {
      credit: 'Production credit',
      campaign: 'Publicity acknowledgement',
      invitations: '6 invitations',
      visit: null,
      practical: null,
    },
  },
  {
    id: 'business',
    title: 'Morecambe business supporter',
    shortTitle: 'Business supporter',
    contribution: '£500',
    summary: 'A supporter credit, campaign acknowledgement and two premiere invitations.',
    benefits: {
      credit: 'Supporter credit',
      campaign: 'Campaign acknowledgement',
      invitations: '2 invitations',
      visit: null,
      practical: null,
    },
  },
  {
    id: 'practical',
    title: 'Practical partner',
    shortTitle: 'Practical partner',
    contribution: 'In-kind',
    summary: 'Offer kit, transport, catering or another service. We’ll agree a value and an appropriate credit.',
    benefits: {
      credit: 'Credit by agreement',
      campaign: null,
      invitations: null,
      visit: null,
      practical: 'Goods or services at agreed value',
    },
  },
];

const benefitRows = [
  ['Credit', offer => offer.benefits.credit],
  ['Campaign and publicity', offer => offer.benefits.campaign],
  ['Premiere invitations', offer => offer.benefits.invitations],
  ['Set visit', offer => offer.benefits.visit],
  ['Practical contribution', offer => offer.benefits.practical],
];

const packageGrid = document.querySelector('#package-grid');
const compare = document.querySelector('#compare');
const compareChoices = document.querySelector('#compare-choices');
const differences = document.querySelector('#differences');
const compareStatus = document.querySelector('#compare-status');
const tableScroll = document.querySelector('#table-scroll');
const form = document.querySelector('#interest-form');
const packageSelect = document.querySelector('#interest-package');
const formStatus = document.querySelector('#form-status');
const manualCopy = document.querySelector('#manual-copy');
const contactEmail = 'contactmattpanesh@gmail.com';

function renderPackages() {
  packageGrid.innerHTML = packages.map(offer => `
    <article class="package-card ${offer.id}">
      <h3>${offer.title}</h3>
      <p class="package-price">${offer.contribution}</p>
      <p>${offer.summary}</p>
      <a class="button ${offer.id === 'principal' ? 'button-gold' : 'button-light-outline'}" href="#interest"
        data-package="${offer.id}" aria-label="Enquire about ${offer.title}">Enquire</a>
    </article>
  `).join('');

  compareChoices.insertAdjacentHTML('beforeend', packages.map((offer, index) => `
    <label class="compare-choice">
      <input type="checkbox" value="${offer.id}" ${index < 2 ? 'checked' : ''}>
      ${offer.shortTitle}
    </label>
  `).join(''));

  packageSelect.add(new Option('Help me choose', ''));
  for (const offer of packages) {
    packageSelect.add(new Option(`${offer.title} · ${offer.contribution}`, offer.id));
  }
  packageSelect.add(new Option('Discuss a different contribution', 'custom'));
}

function updateComparison() {
  const activeIds = new Set([...compareChoices.querySelectorAll('input:checked')].map(input => input.value));
  const selected = packages.filter(offer => activeIds.has(offer.id));
  differences.disabled = selected.length < 2;
  tableScroll.hidden = selected.length === 0;
  if (!selected.length) {
    compareStatus.textContent = 'Select a level to view its benefits, or select two or more to compare.';
    tableScroll.replaceChildren();
    return;
  }

  const filtered = differences.checked && !differences.disabled;
  const rows = benefitRows.filter(([, benefit]) => !filtered || new Set(selected.map(benefit)).size > 1);
  compareStatus.textContent = selected.length === 1
    ? 'Showing 1 package. Select another to compare.'
    : `Comparing ${selected.length} packages${filtered ? ' · shared benefits hidden' : ''}.`;

  tableScroll.innerHTML = `
    <table class="comparison-table">
      <caption class="sr-only">Proposed sponsorship benefits by package</caption>
      <thead>
        <tr><th scope="col">Proposed benefit</th>${selected.map(offer =>
          `<th scope="col">${offer.shortTitle}<br>${offer.contribution}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${rows.map(([label, benefit]) => `
          <tr><th scope="row">${label}</th>${selected.map(offer => {
            const value = benefit(offer);
            return value ? `<td>${value}</td>` : '<td class="unavailable"><span aria-hidden="true">—</span><span class="sr-only">Outside this proposed package</span></td>';
          }).join('')}</tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function closeCopyStatus() {
  formStatus.hidden = true;
  manualCopy.hidden = true;
}

function makeEnquiry() {
  const data = new FormData(form);
  const offer = packages.find(item => item.id === data.get('package'));
  const contribution = offer
    ? `${offer.title} (${offer.contribution})`
    : data.get('package') === 'custom' ? 'A different contribution' : 'I’d like help choosing a package';
  const name = data.get('name').trim();
  const organisation = data.get('organisation').trim();
  const focus = data.getAll('focus');
  const message = data.get('message').trim();
  const subject = 'Jekyll & Hyde sponsorship enquiry';
  const body = [
    'Hi Matt,', '',
    'I’d like to discuss sponsorship for Dreamcraft’s Jekyll & Hyde.', '',
    `Name: ${name}`,
    organisation && `Organisation: ${organisation}`,
    `Package or contribution: ${contribution}`,
    focus.length && `Interested in supporting: ${focus.join(', ')}`,
    ...(message ? ['', message] : []),
    '', 'Best wishes,', name,
  ].filter(line => line === '' || line).join('\n');
  return { subject, body };
}

renderPackages();
updateComparison();
compare.hidden = false;
form.hidden = false;

compareChoices.addEventListener('change', updateComparison);
differences.addEventListener('change', updateComparison);
packageGrid.addEventListener('click', event => {
  const link = event.target.closest('[data-package]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  packageSelect.value = link.dataset.package;
  closeCopyStatus();
});
form.addEventListener('input', closeCopyStatus);

form.addEventListener('submit', event => {
  event.preventDefault();
  const { subject, body } = makeEnquiry();
  formStatus.textContent = 'If your email app doesn’t open, use Copy enquiry and paste into a new email.';
  formStatus.hidden = false;
  window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
});

document.querySelector('#copy-enquiry').addEventListener('click', async () => {
  if (!form.reportValidity()) return;
  const { subject, body } = makeEnquiry();
  const text = `To: ${contactEmail}\nSubject: ${subject}\n\n${body}`;
  try {
    await navigator.clipboard.writeText(text);
    manualCopy.hidden = true;
    formStatus.textContent = 'Enquiry copied. Paste it into an email when you’re ready.';
  } catch {
    manualCopy.value = text;
    manualCopy.hidden = false;
    manualCopy.focus();
    manualCopy.select();
    formStatus.textContent = 'Copy the selected text and paste it into an email.';
  }
  formStatus.hidden = false;
});
