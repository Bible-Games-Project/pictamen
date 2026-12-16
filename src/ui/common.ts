import type { Player } from '../game/types';
import { t } from '../i18n/es';
import { h } from './dom';
import { confirmModal } from './modal';

export function logo(small = false) {
  return h('div', { class: small ? 'logo logo-small' : 'logo' },
    h('span', { class: 'logo-mark', 'aria-hidden': 'true' }, brushIcon()),
    h('span', { class: 'logo-text' }, t.appName),
  );
}

export function brushIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.innerHTML = `
    <path d="M44 6l14 14-24 24-14-14z" fill="#ffc43d" stroke="#2a1659" stroke-width="4" stroke-linejoin="round"/>
    <path d="M20 30l14 14-4 4c-3 3-8 3-11 0l-3-3c-3-3-3-8 0-11z" fill="#5ef0ff" stroke="#2a1659" stroke-width="4" stroke-linejoin="round"/>
    <path d="M15 47c-4 1-7 4-8 11 7-1 10-4 11-8" fill="#5ef0ff" stroke="#2a1659" stroke-width="4" stroke-linejoin="round"/>`;
  return svg;
}

export function avatar(player: Player, size: 'sm' | 'md' | 'lg' = 'md') {
  return h('span', { class: `avatar avatar-${size}`, style: `--c:${player.color}` },
    player.name.trim().charAt(0).toUpperCase() || '?');
}

/** Top bar for in-game screens: quit button, a label and an optional timer. */
export function topBar(label: string, onQuit: () => void, right?: HTMLElement) {
  return h('header', { class: 'topbar' },
    h('button', {
      class: 'icon-btn', 'aria-label': t.quit,
      onclick: async () => {
        if (await confirmModal(t.quitConfirm, t.quit, t.back)) onQuit();
      },
    }, '✕'),
    h('div', { class: 'topbar-label' }, label),
    right ?? h('div', { class: 'icon-btn-spacer' }),
  );
}
