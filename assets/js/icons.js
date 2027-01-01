/* 企业级自绘线性 SVG 图标库（纯原创几何线条，stroke 1.7，零 emoji，零第三方图标版权素材） */
(function () {
  const S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  const map = {
    dashboard: `<rect x="3" y="3" width="7.5" height="9" rx="1.2"/><rect x="13.5" y="3" width="7.5" height="5.5" rx="1.2"/><rect x="13.5" y="12" width="7.5" height="9" rx="1.2"/><rect x="3" y="15.5" width="7.5" height="5.5" rx="1.2"/>`,
    grid: `<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>`,
    city: `<path d="M3 21h18"/><path d="M5 21V7l7-4v18"/><path d="M12 9h7v12"/><path d="M8 9h1M8 13h1M8 17h1M15 12h1M15 16h1"/>`,
    factory: `<path d="M3 21V10l5 3V10l5 3V5h8v16H3z"/><path d="M7 17h2M12 17h2M17 17h1"/>`,
    order: `<path d="M9 4h6l1 2h3v15H5V6h3l1-2z"/><path d="M9 11h6M9 15h4"/>`,
    schedule: `<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><rect x="6" y="13" width="4" height="3" fill="currentColor" stroke="none"/><rect x="12" y="13" width="6" height="3" fill="currentColor" opacity=".45"/>`,
    quality: `<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>`,
    trace: `<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7.3 11L16.7 6M7.3 13l9.4 5"/>`,
    warehouse: `<path d="M3 21V9l9-6 9 6v12H3z"/><path d="M7 21v-8h10v8M7 16.5h10"/>`,
    machine: `<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h4"/><circle cx="16.5" cy="13.5" r="2.5"/>`,
    cpu: `<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx=".8"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>`,
    twin: `<path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3L12 2.5z"/><path d="M3.5 7.3L12 12.2l8.5-4.9M12 12.2v9.3"/><path d="M7.75 4.9l8.5 4.8" stroke-dasharray="2 2"/>`,
    layers: `<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/>`,
    ai: `<path d="M12 3l1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8-4.8-1.8 4.8-1.8L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>`,
    chart: `<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M13 16V7M18 16v-6"/>`,
    network: `<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M10.7 7L6.3 16.7M13.3 7l4.4 9.7M7.5 19h9"/>`,
    policy: `<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>`,
    policyDoc: `<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h4"/>`,
    menu: `<path d="M4 6h16M4 12h16M4 18h16"/>`,
    panelLeft: `<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>`,
    bell: `<path d="M18 8a6 6 0 00-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10 21h4"/>`,
    search: `<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/>`,
    sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`,
    moon: `<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>`,
    settings: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>`,
    user: `<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5"/>`,
    users: `<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14.8c2.4.6 4 2.2 4 5.2"/>`,
    chevronRight: `<path d="M9 6l6 6-6 6"/>`,
    chevronDown: `<path d="M6 9l6 6 6-6"/>`,
    close: `<path d="M6 6l12 12M18 6L6 18"/>`,
    plus: `<path d="M12 5v14M5 12h14"/>`,
    check: `<path d="M5 12l4.5 4.5L19 7"/>`,
    alert: `<path d="M12 3l10 18H2L12 3z"/><path d="M12 9v5M12 17.5h.01"/>`,
    info: `<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>`,
    clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,
    play: `<path d="M6 4l14 8-14 8V4z"/>`,
    pause: `<path d="M7 4v16M17 4v16"/>`,
    expand: `<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>`,
    refresh: `<path d="M21 12a9 9 0 11-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>`,
    download: `<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>`,
    send: `<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>`,
    presentation: `<path d="M3 4h18v12H3z"/><path d="M12 16v5M8 21l4-5 4 5M7 12l3-3 3 2 4-4"/>`,
    shield: `<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/>`,
    leaf: `<path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14z"/><path d="M5 19l7-7"/>`,
    globe: `<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9z"/>`,
    link: `<path d="M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.5-1.5"/>`,
    scan: `<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10"/>`,
    box: `<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>`,
    filter: `<path d="M4 5h16l-6 7v5l-4 2v-7L4 5z"/>`,
    book: `<path d="M4 19.5A2.5 2.5 0 016.5 17H20V4H6.5A2.5 2.5 0 004 6.5v13z"/><path d="M4 19.5A2.5 2.5 0 006.5 22H20v-5"/>`,
    external: `<path d="M14 4h6v6M20 4L10 14M18 13v6a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h6"/>`,
    building: `<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M10 21v-4h4v4"/>`
  };
  window.Icon = function (name, cls) {
    const body = map[name] || map.grid;
    return `<svg class="${cls || ''}" ${S} aria-hidden="true">${body}</svg>`;
  };
  window.iconList = Object.keys(map);
})();
