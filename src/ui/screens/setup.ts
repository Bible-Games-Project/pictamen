import { PLAYER_COLORS } from '../../game/game';
import { t } from '../../i18n/es';
import { h, show } from '../dom';
import { startLocalGame } from '../localFlow';
import { titleScreen } from './title';

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 10;
const STORAGE_KEY = 'pictamen.setup';

interface SavedSetup {
  names: string[];
  rounds: number;
  drawSeconds: number;
}

function load(): SavedSetup {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && Array.isArray(saved.names)) return saved;
  } catch {
    /* ignore corrupt storage */
  }
  return { names: ['', '', ''], rounds: 3, drawSeconds: 60 };
}

function segmented<T extends number>(values: T[], current: T, label: (v: T) => string, onPick: (v: T) => void) {
  const wrap = h('div', { class: 'segmented' });
  const render = (selected: T) => {
    wrap.replaceChildren(
      ...values.map((v) =>
        h('button', {
          class: v === selected ? 'seg on' : 'seg',
          onclick: () => {
            onPick(v);
            render(v);
          },
        }, label(v)),
      ),
    );
  };
  render(current);
  return wrap;
}

export function setupScreen() {
  const state = load();
  const list = h('div', { class: 'player-list' });

  const renderList = () => {
    const rows: (HTMLElement | false)[] = [
      ...state.names.map((name, i) =>
        h('div', { class: 'player-row' },
          h('span', { class: 'avatar avatar-sm', style: `--c:${PLAYER_COLORS[i % PLAYER_COLORS.length]}` }, String(i + 1)),
          h('input', {
            class: 'input',
            value: name,
            maxLength: 14,
            placeholder: t.playerPlaceholder(i + 1),
            autocomplete: 'off',
            oninput: (e: Event) => (state.names[i] = (e.target as HTMLInputElement).value),
          }),
          state.names.length > MIN_PLAYERS &&
            h('button', {
              class: 'icon-btn icon-btn-sm', 'aria-label': t.removePlayer,
              onclick: () => {
                state.names.splice(i, 1);
                renderList();
              },
            }, '✕'),
        ),
      ),
      state.names.length < MAX_PLAYERS &&
        h('button', {
          class: 'btn btn-ghost btn-small',
          onclick: () => {
            state.names.push('');
            renderList();
            (list.querySelectorAll('input')[state.names.length - 1] as HTMLInputElement | undefined)?.focus();
          },
        }, t.addPlayer),
    ];
    list.replaceChildren(...rows.filter((r): r is HTMLElement => r !== false));
  };
  renderList();

  const start = () => {
    const names = state.names.map((n, i) => n.trim() || t.playerPlaceholder(i + 1));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    startLocalGame(names, { rounds: state.rounds, drawSeconds: state.drawSeconds, guessSeconds: 20 });
  };

  show(
    h('main', { class: 'screen screen-setup' },
      h('header', { class: 'topbar' },
        h('button', { class: 'icon-btn', 'aria-label': t.back, onclick: () => titleScreen() }, '←'),
        h('div', { class: 'topbar-label' }, t.setupTitle),
        h('div', { class: 'icon-btn-spacer' }),
      ),
      h('section', { class: 'panel' }, list),
      h('section', { class: 'panel stack' },
        h('label', { class: 'field-label' }, t.rounds),
        segmented([1, 2, 3, 5], state.rounds, String, (v) => (state.rounds = v)),
        h('label', { class: 'field-label' }, t.drawTime),
        segmented([45, 60, 90, 120], state.drawSeconds, t.seconds, (v) => (state.drawSeconds = v)),
      ),
      h('button', { class: 'btn btn-gold btn-big', onclick: start }, t.start),
    ),
  );
}
