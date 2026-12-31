// Who makes Photu, where to follow them, and how to reach them. Every link opens in the browser, and only when clicked.
import { call } from './bridge.js';
import { actionButton, createReport, h } from './parts.js';

const PLACES = [
  { name: 'website', label: 'Website', note: '12thpass-engineer.darsan.co.in' },
  { name: 'youtube', label: 'YouTube', note: 'Videos and guides' },
  { name: 'instagram', label: 'Instagram', note: '@12thpass_engineer' },
  { name: 'whatsapp', label: 'WhatsApp channel', note: 'News on your phone' },
  { name: 'github', label: 'GitHub', note: 'The code of Photu' },
];

const createPlaces = (report) =>
  h(
    'ul',
    { class: 'places' },
    PLACES.map(({ name, label, note }) =>
      h(
        'li',
        {},
        h(
          'button',
          { class: 'place', type: 'button', onclick: () => call('openLink', { name }).catch((error) => report(error.message)) },
          h('img', { src: `brands/${name}.svg`, alt: '' }),
          h('span', {}, h('span', { class: 'choice-label' }, label), h('span', { class: 'note' }, note)),
        ),
      ),
    ),
  );

const createOpener = (report) => (name, label, kind) => actionButton({ label, kind, report }, () => call('openLink', { name }));

const OPINION = 'Something broken, or something missing? Tell us. No degree needed.';

/** The small way to the feedback form at the end of the home page. */
export const createOpinion = (report) => {
  const element = h('section', {}, h('p', {}, OPINION), h('div', { class: 'actions' }, createOpener(report)('feedback', 'Share your opinion')));
  element.hidden = true;
  call('getAbout').then(
    ({ links }) => {
      element.hidden = !links.feedback;
    },
    (error) => report(error.message),
  );
  return element;
};

/** Asks for nothing here: the form is on the website, and the user decides there. */
const createUpdates = (open) =>
  h(
    'section',
    {},
    h('h2', {}, 'Get an email when there is a new version'),
    h('p', {}, "Photu doesn't update itself. Leave your name and email on our website, and we'll tell you about new versions."),
    h('p', { class: 'note' }, 'This is optional. We use them only for Photu, and never sell or share them.'),
    h('div', { class: 'actions' }, open('updates', 'Get update emails'), open('privacy', 'Privacy', 'quiet')),
  );

export const contactPage = () => {
  const { element, report } = createReport();
  const open = createOpener(report);
  const forms = h('div', { class: 'sections' });
  const version = h('p', { class: 'note' });
  forms.hidden = true;
  call('getAbout').then(
    (about) => {
      version.textContent = `Photu ${about.version}`;
      if (about.links.feedback) {
        forms.hidden = false;
        forms.replaceChildren(
          h(
            'section',
            {},
            h('h2', {}, 'Tell us what you think'),
            h('p', {}, OPINION),
            h('p', { class: 'note' }, 'The form opens in your browser. Photu only tells it which version you have.'),
            h('div', { class: 'actions' }, open('feedback', 'Send feedback', 'primary')),
          ),
          createUpdates(open),
        );
      }
    },
    (error) => report(error.message),
  );
  return [
    h('h1', {}, '12thPass Engineer'),
    h('p', { class: 'intro' }, 'Made by 12thPass Engineer. Questions or problems? Reach me here.'),
    createPlaces(report),
    element,
    forms,
    h(
      'div',
      { class: 'credit' },
      h('p', { class: 'note' }, 'Photu is built on Immich, made by the Immich team, and is free software under the GNU AGPL v3. It is not an official Immich release.'),
      version,
    ),
  ];
};

/** Shown once, after the first setup. */
export const showThanks = async (onDone) => {
  const { links } = await call('getAbout').catch(() => ({ links: {} }));
  const { element, report } = createReport();
  document.body.replaceChildren(
    h(
      'main',
      { class: 'thanks' },
      h(
        'div',
        { class: 'page' },
        h('img', { class: 'thanks-logo', src: 'logo.svg', alt: '' }),
        h('h1', {}, 'Thank you for giving Photu a try'),
        h('p', { class: 'intro' }, 'Photu is free. If you like it, please support us by following along.'),
        createPlaces(report),
        links.updates && h('div', { class: 'sections' }, createUpdates(createOpener(report))),
        element,
        h('div', { class: 'actions' }, actionButton({ label: 'Go to Photu', kind: 'primary', report }, onDone)),
      ),
    ),
  );
};
