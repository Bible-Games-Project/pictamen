import { t } from '../../i18n/es';
import { h, show } from '../dom';
import { logo } from '../common';
import { openModal } from '../modal';
import { setupScreen } from './setup';

export function titleScreen() {
  const howTo = () => {
    const close = openModal(
      h('div', { class: 'stack' },
        h('h2', { class: 'panel-title' }, t.howToPlay),
        h('ol', { class: 'howto' }, t.howToPlaySteps.map((s) => h('li', null, s))),
        h('button', { class: 'btn btn-gold', onclick: () => close() }, t.close),
      ),
    );
  };

  show(
    h('main', { class: 'screen screen-home' },
      h('div', { class: 'title-hero' },
        logo(),
        h('p', { class: 'tagline' }, t.tagline),
      ),
      h('div', { class: 'title-actions' },
        h('button', { class: 'btn btn-gold btn-big', onclick: () => setupScreen() },
          h('span', null, t.playLocal),
          h('small', null, t.playLocalHint),
        ),
        h('button', { class: 'btn btn-stone btn-big', disabled: true },
          h('span', null, t.playOnline),
          h('small', null, t.comingSoon),
        ),
        h('button', { class: 'btn btn-ghost', onclick: howTo }, t.howToPlay),
      ),
    ),
  );
}
