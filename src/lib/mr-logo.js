/*
 * <mr-logo> — Muhammadrizo Rustamov portfolio monogrammasi (animatsiyali, interaktiv Web Component).
 *
 * M va R umumiy ustun bilan bitta ligaturaga birlashgan; chiziqlar elektron sxema
 * yo'llari kabi, burilishlarda tugunlar (graf / algoritm ramzi). To'q plitka,
 * zumrad aksent — saytning o'z palitrasi.
 *
 * Atributlar:
 *   size      — belgi o'lchami, px (standart 120)
 *   wordmark  — yonida ism va "ACADEMIC PORTFOLIO" yozuvi
 *   name      — ism (standart "Muhammadrizo Rustamov")
 *   tagline   — kichik yozuv (standart "Academic Portfolio")
 *
 * Harakatlar: ochilishda yo'llar chiziladi va tugunlar yonadi; doimiy: yo'llar
 * bo'ylab signal oqadi, orqadagi orbita aylanadi; sichqoncha bilan 3D buriladi va
 * plitka ichida yorug'lik sichqonchaga ergashadi; tugun ustiga borilsa yonadi;
 * bosilganda "kompilyatsiya": tugunlardan to'lqin tarqaladi, yo'llar qayta chiziladi.
 * prefers-reduced-motion hurmat qilinadi.
 */
(() => {
  if (typeof window === 'undefined' || customElements.get('mr-logo')) return;

  const PATH_M = 'M24,70 V30 L37,50 L50,30 V70';
  const PATH_R = 'M50,30 H62 A10,10 0 0 1 62,50 H50 M61,50 L76,70';
  const NODES = [[24, 70], [24, 30], [37, 50], [50, 30], [50, 70], [50, 50], [72, 40], [76, 70]];

  const nodeSvg = NODES.map(([x, y], i) => `
    <g class="nd" style="--i:${i}">
      <circle class="ring" cx="${x}" cy="${y}" r="3"/>
      <circle class="node" cx="${x}" cy="${y}" r="3"/>
      <circle class="hit" cx="${x}" cy="${y}" r="6"/>
    </g>`).join('');

  // nozik to'r (saytdagi grid fon kabi)
  let grid = '';
  for (let v = 14; v <= 86; v += 8) grid += `M${v},6V94M6,${v}H94`;

  const tpl = document.createElement('template');
  tpl.innerHTML = `
<style>
  :host{display:inline-block;--size:120px;-webkit-tap-highlight-color:transparent}
  .wrap{display:inline-flex;align-items:center;gap:calc(var(--size)*.16);user-select:none}
  .tilt{width:var(--size);height:var(--size);transition:transform .25s ease-out;will-change:transform;cursor:pointer;border-radius:24%}
  svg{width:100%;height:100%;display:block;overflow:visible;filter:drop-shadow(0 calc(var(--size)*.06) calc(var(--size)*.12) rgba(7,134,91,.28));transition:filter .3s}
  .tilt:hover svg{filter:drop-shadow(0 calc(var(--size)*.08) calc(var(--size)*.16) rgba(16,185,129,.45))}

  .tile{fill:#0B110E}
  .edge{fill:none;stroke:url(#mr-edge);stroke-width:1.2}
  .grid{fill:none;stroke:#10B981;stroke-opacity:.07;stroke-width:.4}
  .spot{opacity:0;transition:opacity .3s}
  .tilt:hover .spot{opacity:1}

  .orbit{fill:none;stroke:#10B981;stroke-opacity:.22;stroke-width:.7;stroke-dasharray:1.5 3.5;transform-box:view-box;transform-origin:50px 50px;animation:spin 40s linear infinite}
  .orbit2{stroke-opacity:.12;stroke-dasharray:8 6;animation-duration:60s;animation-direction:reverse}
  @keyframes spin{to{transform:rotate(360deg)}}

  .trace{fill:none;stroke:url(#mr-trace);stroke-width:5.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:100;animation:draw 1.1s cubic-bezier(.5,.1,.2,1) .2s both}
  .trace.r{animation-delay:.6s}
  .ready .trace{animation:none;stroke-dasharray:none}
  .compile .trace{stroke-dasharray:100;animation:draw .8s cubic-bezier(.5,.1,.2,1) both}
  .compile .trace.r{animation-delay:.25s}
  @keyframes draw{from{stroke-dashoffset:100}}

  .pulse{fill:none;stroke:#ECFDF5;stroke-width:3;stroke-linecap:round;stroke-dasharray:7 140;stroke-dashoffset:7;filter:url(#mr-blur);animation:pulse 3.2s linear infinite}
  .pulse.r{animation-delay:-1.6s}
  @keyframes pulse{from{stroke-dashoffset:7}to{stroke-dashoffset:-100}}

  .node{fill:#0B110E;stroke:#34D399;stroke-width:1.6;transform-box:fill-box;transform-origin:center;
        transition:transform .25s cubic-bezier(.34,1.56,.64,1),fill .2s;animation:pop .45s cubic-bezier(.34,1.56,.64,1) calc(1s + var(--i)*70ms) both}
  .ready .node{animation:none}
  @keyframes pop{from{transform:scale(0)}}
  .hit{fill:transparent}
  .nd:hover .node{fill:#A7F3D0;transform:scale(1.5);filter:url(#mr-glow)}
  .ring{fill:none;stroke:#6EE7B7;stroke-width:1;opacity:0;transform-box:fill-box;transform-origin:center}
  .compile .ring{animation:ripple .8s ease-out calc(var(--i)*45ms) both}
  @keyframes ripple{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(4.5)}}

  .word{display:none;flex-direction:column;gap:calc(var(--size)*.07)}
  :host([wordmark]) .word{display:flex}
  .nm{font:700 calc(var(--size)*.2)/1.05 'Plus Jakarta Sans',Inter,system-ui,-apple-system,sans-serif;letter-spacing:-.02em;color:inherit;white-space:nowrap;animation:up .7s cubic-bezier(.2,.8,.2,1) .3s both}
  .tg{font:500 calc(var(--size)*.085)/1 ui-monospace,'JetBrains Mono',SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.2em;text-transform:uppercase;color:#10B981;white-space:nowrap}
  .tg .cur{display:inline-block;width:.6em;margin-left:.15em;animation:blink 1s steps(1) infinite}
  @keyframes blink{50%{opacity:0}}
  @keyframes up{from{opacity:0;transform:translateY(.3em)}}

  @media (prefers-reduced-motion:reduce){
    *{animation:none!important;transition:none!important}
    .pulse,.ring{display:none}
  }
</style>
<div class="wrap">
  <div class="tilt">
    <svg viewBox="0 0 100 100" role="img">
      <defs>
        <linearGradient id="mr-trace" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#6EE7B7"/><stop offset=".5" stop-color="#10B981"/><stop offset="1" stop-color="#07865B"/>
        </linearGradient>
        <linearGradient id="mr-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#34D399" stop-opacity=".8"/><stop offset=".5" stop-color="#10B981" stop-opacity=".2"/><stop offset="1" stop-color="#07865B" stop-opacity=".6"/>
        </linearGradient>
        <radialGradient id="mr-spot" r=".5"><stop offset="0" stop-color="#10B981" stop-opacity=".35"/><stop offset="1" stop-color="#10B981" stop-opacity="0"/></radialGradient>
        <radialGradient id="mr-core" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#10B981" stop-opacity=".16"/><stop offset="1" stop-color="#10B981" stop-opacity="0"/></radialGradient>
        <clipPath id="mr-clip"><rect x="4" y="4" width="92" height="92" rx="22"/></clipPath>
        <filter id="mr-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".7"/></filter>
        <filter id="mr-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect class="tile" x="4" y="4" width="92" height="92" rx="22"/>
      <g clip-path="url(#mr-clip)">
        <rect x="4" y="4" width="92" height="92" fill="url(#mr-core)"/>
        <path class="grid" d="${grid}"/>
        <circle class="spot" cx="50" cy="50" r="34" fill="url(#mr-spot)"/>
        <circle class="orbit" cx="50" cy="50" r="40"/>
        <circle class="orbit orbit2" cx="50" cy="50" r="44"/>
      </g>
      <rect class="edge" x="4.6" y="4.6" width="90.8" height="90.8" rx="21.4"/>
      <path class="trace" d="${PATH_M}" pathLength="100"/>
      <path class="trace r" d="${PATH_R}" pathLength="100"/>
      <path class="pulse" d="${PATH_M}" pathLength="100"/>
      <path class="pulse r" d="${PATH_R}" pathLength="100"/>
      ${nodeSvg}
    </svg>
  </div>
  <div class="word">
    <span class="nm"></span>
    <span class="tg"><span class="tgt"></span><span class="cur">_</span></span>
  </div>
</div>`;

  class MrLogo extends HTMLElement {
    static get observedAttributes() { return ['size', 'name', 'tagline']; }
    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      root.appendChild(tpl.content.cloneNode(true));
      this.$tilt = root.querySelector('.tilt');
      this.$svg = root.querySelector('svg');
      this.$spot = root.querySelector('.spot');
      this.$nm = root.querySelector('.nm');
      this.$tg = root.querySelector('.tgt');
      this._move = this._move.bind(this);
      this._leave = this._leave.bind(this);
      this._click = this._click.bind(this);
    }
    connectedCallback() {
      this._render();
      this.$tilt.addEventListener('pointermove', this._move);
      this.$tilt.addEventListener('pointerleave', this._leave);
      this.$tilt.addEventListener('click', this._click);
      this._t = setTimeout(() => this.$svg.classList.add('ready'), 1900);
      this._type();
    }
    disconnectedCallback() {
      this.$tilt.removeEventListener('pointermove', this._move);
      this.$tilt.removeEventListener('pointerleave', this._leave);
      this.$tilt.removeEventListener('click', this._click);
      clearTimeout(this._t);
      clearInterval(this._ti);
    }
    attributeChangedCallback() { if (this.isConnected) this._render(); }
    _render() {
      const s = parseFloat(this.getAttribute('size') || '') || 120;
      this.style.setProperty('--size', s + 'px');
      this.$nm.textContent = this.getAttribute('name') || 'Muhammadrizo Rustamov';
      this._tagline = this.getAttribute('tagline') || 'Academic Portfolio';
      this.$tg.textContent = this._tagline;
      this.$svg.setAttribute('aria-label', this.$nm.textContent);
    }
    // "ACADEMIC PORTFOLIO" terminaldagidek yozilib chiqadi
    _type() {
      if (!this.hasAttribute('wordmark') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const full = this._tagline;
      let i = 0;
      this.$tg.textContent = '';
      clearInterval(this._ti);
      setTimeout(() => {
        this._ti = setInterval(() => {
          this.$tg.textContent = full.slice(0, ++i);
          if (i >= full.length) clearInterval(this._ti);
        }, 55);
      }, 600);
    }
    _move(e) {
      const r = this.$tilt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const k = r.width < 80 ? 12 : 20;
      this.$tilt.style.transform = `perspective(600px) rotateY(${((x - .5) * k).toFixed(1)}deg) rotateX(${(-(y - .5) * k).toFixed(1)}deg) scale(1.04)`;
      this.$spot.setAttribute('cx', (x * 100).toFixed(1));
      this.$spot.setAttribute('cy', (y * 100).toFixed(1));
    }
    _leave() { this.$tilt.style.transform = ''; }
    _click() {
      if (this._busy || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this._busy = true;
      this.$svg.classList.add('ready');
      this.$svg.classList.remove('compile');
      void this.$svg.getBoundingClientRect();
      this.$svg.classList.add('compile');
      setTimeout(() => { this.$svg.classList.remove('compile'); this._busy = false; }, 1200);
      this.dispatchEvent(new CustomEvent('logo-click', { bubbles: true, composed: true }));
    }
  }
  customElements.define('mr-logo', MrLogo);
})();
