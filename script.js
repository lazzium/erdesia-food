// Pricing tiers from Erdesia Food's real CHF catalog
const PRICING_TIERS = {
  tier1: {
    short: '1 étage',
    label: 'Layer Cake · 1 étage',
    twoTiers: false,
    note: 'Gâteaux sur 1 étage · Cliquez sur votre nombre de parts :',
    rows: [
      { parts: '6 à 8 personnes', count: 8, base: 70, price: 'dès CHF 70' },
      { parts: '10 personnes', count: 10, base: 85, price: 'dès CHF 85' },
      { parts: '15 personnes', count: 15, base: 120, price: 'dès CHF 120' },
      { parts: '20 personnes', count: 20, base: 160, price: 'dès CHF 160' },
      { parts: '30 personnes', count: 30, base: 230, price: 'dès CHF 230' }
    ]
  },
  tier2fake: {
    short: '2 étages (1 factice)',
    label: 'Layer Cake · 2 étages (1 factice)',
    twoTiers: true,
    note: '2 étages dont 1 factice (le haut est un décor) · Cliquez sur vos parts :',
    rows: [
      { parts: '6 à 8 personnes', count: 8, base: 110, price: 'dès CHF 110' },
      { parts: '10 à 12 personnes', count: 12, base: 125, price: 'dès CHF 125' },
      { parts: '15 personnes', count: 15, base: 160, price: 'dès CHF 160' },
      { parts: '20 personnes', count: 20, base: 200, price: 'dès CHF 200' },
      { parts: '30 personnes', count: 30, base: 270, price: 'dès CHF 270' }
    ]
  },
  tier2real: {
    short: '2 étages comestibles',
    label: 'Layer Cake · 2 étages comestibles',
    twoTiers: true,
    note: '2 étages entièrement comestibles · Cliquez sur vos parts :',
    rows: [
      { parts: '40 personnes', count: 40, base: 280, price: 'dès CHF 280' },
      { parts: '50 personnes', count: 50, base: 335, price: 'dès CHF 335' },
      { parts: '60 personnes', count: 60, base: 390, price: 'dès CHF 390' },
      { parts: '70 personnes', count: 70, base: 445, price: 'dès CHF 445' },
      { parts: '80 personnes', count: 80, base: 495, price: 'dès CHF 495' }
    ]
  }
};

document.documentElement.classList.add('js-motion');

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = !mobileDrawer.hasAttribute('hidden');
      if (isOpen) {
        mobileDrawer.setAttribute('hidden', '');
        menuToggle.setAttribute('aria-expanded', 'false');
      } else {
        mobileDrawer.removeAttribute('hidden');
        menuToggle.setAttribute('aria-expanded', 'true');
      }
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.setAttribute('hidden', '');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Scroll progress bar, sticky header elevation & active nav pill
  const header = document.querySelector('.site-header');
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-pill'));
  const trackedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      const el = id ? document.getElementById(id) : null;
      return el ? { link, el } : null;
    })
    .filter(Boolean);

  let scrollTicking = false;
  function updateScrollUI() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${ratio}%`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 36);
    }

    const probeY = scrollY + 180;
    let activeId = '';
    for (const item of trackedSections) {
      if (item.el.offsetTop <= probeY) {
        activeId = item.el.id;
      }
    }
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', isMatch);
    });

    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  // 3. Staggered Scroll Reveals via IntersectionObserver
  const revealGroups = [
    '.tilted-frame',
    '.rack-card',
    '.flavor-card',
    '.supplements-box',
    '.pricing-reference, .selection-summary',
    '.step-card',
    '.testimonial-card',
    '.polaroid-frame',
    '.about-content',
    '.quote-form'
  ];

  const revealTargets = [];
  revealGroups.forEach((selector) => {
    const els = Array.from(document.querySelectorAll(selector));
    els.forEach((el, idx) => {
      el.classList.add('reveal');
      el.style.setProperty('--reveal-delay', `${Math.min(idx, 5) * 75}ms`);
      revealTargets.push(el);
    });
  });

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  // 4. Subtle desktop-only mouse parallax on Hero floating group
  const heroSection = document.querySelector('.hero');
  const heroFloatGroup = document.querySelector('.hero-float-group');
  if (!prefersReducedMotion && heroSection && heroFloatGroup && window.matchMedia('(pointer: fine)').matches) {
    let rafId = null;
    heroSection.addEventListener('mousemove', (e) => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const rect = heroSection.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        heroFloatGroup.style.transform = `translate3d(${(relX * -14).toFixed(1)}px, ${(relY * -10).toFixed(1)}px, 0)`;
        rafId = null;
      });
    });
    heroSection.addEventListener('mouseleave', () => {
      heroFloatGroup.style.transform = 'translate3d(0, 0, 0)';
    });
  }

  // 5. Layer Cake flavor, format & supplement configurator state
  const GENOISE_COLORS = {
    vanille: '#F4D799',
    chocolat: '#6A3B2B',
    citron: '#F6E06B',
    coco: '#FBF5E6'
  };

  const FOURRAGE_COLORS = {
    mascarpone: { cream: '#FFFDF7', drip: '#FFFDF7' },
    ganache: { cream: '#532B1E', drip: '#462116' },
    nutella: { cream: '#7A4326', drip: '#67361C' },
    beurre: { cream: '#D6BE7B', drip: '#C6B97A' },
    speculoos: { cream: '#D28B46', drip: '#B56F2E' },
    blanc: { cream: '#F8F2E4', drip: '#FBF8F0' }
  };

  const state = {
    tier: 'tier1',
    rowIndex: 0,
    partsCount: 8,
    partsLabel: '6 à 8 personnes',
    basePrice: 70,
    genoise: 'Génoise vanille (Inclus)',
    genoiseShort: 'Génoise vanille',
    genoiseCost: 0,
    fourrage: 'Crème mascarpone vanille',
    garnitures: [], // { label, short, cost, perPart }
    decors: [], // { label, short, cost }
    dietSpecial: false
  };

  const summaryText = document.getElementById('summaryText');
  const summaryEstimate = document.getElementById('summaryEstimate');
  const summaryBreakdown = document.getElementById('summaryBreakdown');
  const dietToggle = document.getElementById('dietToggle');
  const liveTierTitle = document.getElementById('liveTierTitle');
  const livePreviewPrice = document.getElementById('livePreviewPrice');
  const livePreviewTags = document.getElementById('livePreviewTags');
  const priceBreakdown = document.getElementById('priceBreakdown');
  const dockPrice = document.getElementById('dockPrice');
  const dockMeta = document.getElementById('dockMeta');

  const cakeSponges = document.querySelectorAll('#liveCakeSvg .cake-sponge');
  const cakeCreams = document.querySelectorAll('#liveCakeSvg .cake-cream');
  const cakeDrips = document.querySelectorAll('#liveCakeSvg .cake-drip');
  const cakeTier2 = document.getElementById('cakeTier2');
  const topFruits = document.getElementById('topFruits');
  const topChoco = document.getElementById('topChoco');
  const topCrumble = document.getElementById('topCrumble');
  const decTopper = document.getElementById('decTopper');
  const decMacarons = document.getElementById('decMacarons');
  const decMeringues = document.getElementById('decMeringues');
  const decFigurine = document.getElementById('decFigurine');
  const decPrint = document.getElementById('decPrint');
  let lastTotalLabel = '';

  function formatChf(value) {
    return Number.isInteger(value) ? String(value) : value.toFixed(2).replace('.', ',');
  }

  function triggerPop(el, className, duration = 360) {
    if (!el || prefersReducedMotion) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    setTimeout(() => el.classList.remove(className), duration);
  }

  function updateLiveCakePreview(totalLabel, breakdownStr, animatePrice) {
    const tierInfo = PRICING_TIERS[state.tier] || PRICING_TIERS.tier1;
    if (liveTierTitle) {
      liveTierTitle.textContent = `${tierInfo.label} (${state.partsLabel})`;
    }
    if (cakeTier2) {
      cakeTier2.classList.toggle('is-active', tierInfo.twoTiers);
    }

    // Sponge color
    const genLower = state.genoise.toLowerCase();
    let spongeFill = GENOISE_COLORS.vanille;
    if (genLower.includes('chocolat')) spongeFill = GENOISE_COLORS.chocolat;
    else if (genLower.includes('citron')) spongeFill = GENOISE_COLORS.citron;
    else if (genLower.includes('coco')) spongeFill = GENOISE_COLORS.coco;
    cakeSponges.forEach((el) => el.setAttribute('fill', spongeFill));

    // Filling & drip color
    const fourLower = state.fourrage.toLowerCase();
    let palette = FOURRAGE_COLORS.mascarpone;
    if (fourLower.includes('ganache')) palette = FOURRAGE_COLORS.ganache;
    else if (fourLower.includes('nutella')) palette = FOURRAGE_COLORS.nutella;
    else if (fourLower.includes('beurre')) palette = FOURRAGE_COLORS.beurre;
    else if (fourLower.includes('spéculoos')) palette = FOURRAGE_COLORS.speculoos;
    else if (fourLower.includes('blanc')) palette = FOURRAGE_COLORS.blanc;
    cakeCreams.forEach((el) => el.setAttribute('fill', palette.cream));
    cakeDrips.forEach((el) => el.setAttribute('fill', palette.drip));

    // Garnitures
    const garnJoined = state.garnitures.map((g) => g.label).join(' ').toLowerCase();
    if (topFruits) {
      topFruits.classList.toggle('is-active', garnJoined.includes('fruits') || garnJoined.includes('curd'));
    }
    if (topChoco) {
      topChoco.classList.toggle('is-active', garnJoined.includes('nutella') || garnJoined.includes('ferrero'));
    }
    if (topCrumble) {
      topCrumble.classList.toggle(
        'is-active',
        garnJoined.includes('spéculoos') || garnJoined.includes('pralin') || garnJoined.includes('croquants')
      );
    }

    // Decoration supplements
    const decorJoined = state.decors.map((d) => d.label).join(' ').toLowerCase();
    if (decTopper) decTopper.classList.toggle('is-active', decorJoined.includes('topper'));
    if (decMacarons) decMacarons.classList.toggle('is-active', decorJoined.includes('macarons'));
    if (decMeringues) decMeringues.classList.toggle('is-active', decorJoined.includes('meringues'));
    if (decFigurine) decFigurine.classList.toggle('is-active', decorJoined.includes('figurine'));
    if (decPrint) decPrint.classList.toggle('is-active', decorJoined.includes('impression'));

    if (livePreviewPrice) {
      livePreviewPrice.textContent = totalLabel;
      if (animatePrice && lastTotalLabel && lastTotalLabel !== totalLabel) {
        triggerPop(livePreviewPrice, 'is-bumping', 400);
      }
    }
    if (priceBreakdown) {
      priceBreakdown.textContent = breakdownStr;
    }

    if (livePreviewTags) {
      livePreviewTags.innerHTML = '';
      const addTag = (label, variant = '') => {
        const span = document.createElement('span');
        span.className = `preview-tag${variant ? ` preview-tag--${variant}` : ''}`;
        span.textContent = label;
        livePreviewTags.appendChild(span);
      };
      addTag(state.genoiseShort, 'accent');
      addTag(state.fourrage);
      state.garnitures.forEach((g) => addTag(g.short));
      state.decors.forEach((d) => addTag(d.short, 'accent'));
      if (state.dietSpecial) {
        addTag('Sans gluten / lactose (+10 %)', 'diet');
      }
    }
  }

  function updateConfiguratorSummary(animatePrice = true) {
    const tierInfo = PRICING_TIERS[state.tier] || PRICING_TIERS.tier1;

    // Exact itemized CHF math
    const breakdownParts = [`Base ${state.partsLabel} (CHF ${state.basePrice})`];
    let subtotal = state.basePrice;

    if (state.genoiseCost > 0) {
      subtotal += state.genoiseCost;
      breakdownParts.push(`${state.genoiseShort} (+${state.genoiseCost})`);
    }

    state.garnitures.forEach((g) => {
      if (g.perPart > 0) {
        const extra = Math.round(state.partsCount * g.perPart * 100) / 100;
        subtotal += extra;
        breakdownParts.push(`${g.short} (+${formatChf(extra)})`);
      } else if (g.cost > 0) {
        subtotal += g.cost;
        breakdownParts.push(`${g.short} (+${g.cost})`);
      }
    });

    state.decors.forEach((d) => {
      if (d.cost > 0) {
        subtotal += d.cost;
        breakdownParts.push(`${d.short} (+${d.cost})`);
      }
    });

    let total = subtotal;
    if (state.dietSpecial) {
      const dietFee = Math.round(subtotal * 0.1);
      total = subtotal + dietFee;
      breakdownParts.push(`Sans gluten/lactose +10 % (+${dietFee})`);
    }

    const totalLabel = `dès CHF ${formatChf(total)}`;
    const breakdownStr = `${breakdownParts.join(' + ')} = CHF ${formatChf(total)}`;

    const textParts = [
      `${tierInfo.label} (${state.partsLabel})`,
      state.genoise,
      state.fourrage
    ];
    if (state.garnitures.length) {
      textParts.push(`Garnitures : ${state.garnitures.map((g) => g.label).join(', ')}`);
    }
    if (state.decors.length) {
      textParts.push(`Décor : ${state.decors.map((d) => d.label).join(', ')}`);
    }
    if (state.dietSpecial) {
      textParts.push('Option sans gluten / sans lactose (+10 %)');
    }

    summaryText.textContent = textParts.join(' · ');
    summaryEstimate.textContent = totalLabel;
    if (summaryBreakdown) {
      summaryBreakdown.textContent = breakdownStr;
    }
    if (dockPrice) {
      dockPrice.textContent = totalLabel;
    }
    if (dockMeta) {
      dockMeta.textContent = `${tierInfo.short} · ${state.partsLabel}`;
    }

    updateLiveCakePreview(totalLabel, breakdownStr, animatePrice);

    if (animatePrice && lastTotalLabel && lastTotalLabel !== totalLabel) {
      triggerPop(summaryEstimate, 'is-bumping', 400);
    }
    lastTotalLabel = totalLabel;
  }

  document.querySelectorAll('.flavor-options').forEach((groupEl) => {
    const group = groupEl.dataset.group;
    const mode = groupEl.dataset.mode;

    groupEl.querySelectorAll('.flavor-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (mode === 'single') {
          groupEl.querySelectorAll('.flavor-option').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          const cost = Number(btn.dataset.cost || 0);
          const shortName = btn.querySelector('span')?.textContent?.trim() || btn.dataset.value;
          if (group === 'genoise') {
            state.genoise = btn.dataset.value;
            state.genoiseShort = shortName;
            state.genoiseCost = cost;
          } else if (group === 'fourrage') {
            state.fourrage = btn.dataset.value;
          }
        } else {
          btn.classList.toggle('is-selected');
          const selectedBtns = Array.from(groupEl.querySelectorAll('.flavor-option.is-selected'));
          state.garnitures = selectedBtns.map((b) => ({
            label: b.dataset.value,
            short: b.querySelector('span')?.textContent?.trim() || b.dataset.value,
            cost: Number(b.dataset.cost || 0),
            perPart: Number(b.dataset.perPart || 0)
          }));
        }
        triggerPop(btn, 'is-popping', 280);
        updateConfiguratorSummary(true);
      });
    });
  });

  document.querySelectorAll('.supplement-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('is-selected');
      state.decors = Array.from(document.querySelectorAll('.supplement-chip.is-selected')).map((c) => ({
        label: c.dataset.value,
        short: c.querySelector('.sup-name')?.textContent?.trim() || c.dataset.value,
        cost: Number(c.dataset.cost || 0)
      }));
      triggerPop(chip, 'is-popping', 280);
      updateConfiguratorSummary(true);
    });
  });

  if (dietToggle) {
    dietToggle.addEventListener('change', () => {
      state.dietSpecial = dietToggle.checked;
      updateConfiguratorSummary(true);
    });
  }

  // 6. Interactive Pricing Tier & Serving-Size Selector
  const pricingList = document.getElementById('pricingList');
  function renderPricingTier(tierKey) {
    const tier = PRICING_TIERS[tierKey];
    if (!tier || !pricingList) return;
    pricingList.innerHTML = '';

    const noteEl = document.createElement('p');
    noteEl.className = 'pricing-tier-note';
    noteEl.textContent = tier.note;
    pricingList.appendChild(noteEl);

    tier.rows.forEach((row, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pricing-row row-enter${idx === state.rowIndex ? ' is-selected' : ''}`;
      btn.style.animationDelay = `${idx * 40}ms`;

      const span = document.createElement('span');
      span.textContent = row.parts;
      const strong = document.createElement('strong');
      strong.textContent = row.price;

      btn.appendChild(span);
      btn.appendChild(strong);

      btn.addEventListener('click', () => {
        state.rowIndex = idx;
        state.partsCount = row.count;
        state.partsLabel = row.parts;
        state.basePrice = row.base;
        pricingList.querySelectorAll('.pricing-row').forEach((r) => r.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        triggerPop(btn, 'is-popping', 260);
        updateConfiguratorSummary(true);
      });

      pricingList.appendChild(btn);
    });
  }

  document.querySelectorAll('.pricing-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.pricing-tab').forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      const nextTierKey = tab.dataset.tier || 'tier1';
      const nextTier = PRICING_TIERS[nextTierKey] || PRICING_TIERS.tier1;
      state.tier = nextTierKey;
      state.rowIndex = 0;
      state.partsCount = nextTier.rows[0].count;
      state.partsLabel = nextTier.rows[0].parts;
      state.basePrice = nextTier.rows[0].base;

      renderPricingTier(nextTierKey);
      updateConfiguratorSummary(true);
    });
  });

  renderPricingTier('tier1');
  updateConfiguratorSummary(false);

  // 7. Floating Atelier Mini-Dock (shows only inside #atelier when #cakePreviewBar is above viewport)
  const atelierSection = document.getElementById('atelier');
  const cakePreviewBar = document.getElementById('cakePreviewBar');
  const atelierDock = document.getElementById('atelierDock');
  const dockPreviewBtn = document.getElementById('dockPreviewBtn');

  if (atelierSection && cakePreviewBar && atelierDock) {
    let atelierInView = false;
    let previewAboveView = false;

    const syncDockVisibility = () => {
      atelierDock.classList.toggle('is-visible', atelierInView && previewAboveView);
    };

    if ('IntersectionObserver' in window) {
      const atelierObs = new IntersectionObserver(
        (entries) => {
          atelierInView = entries[0]?.isIntersecting || false;
          syncDockVisibility();
        },
        { threshold: 0.05 }
      );
      const previewObs = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          previewAboveView = entry ? !entry.isIntersecting && entry.boundingClientRect.bottom < 80 : false;
          syncDockVisibility();
        },
        { threshold: 0 }
      );
      atelierObs.observe(atelierSection);
      previewObs.observe(cakePreviewBar);
    }

    if (dockPreviewBtn) {
      dockPreviewBtn.addEventListener('click', () => {
        cakePreviewBar.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }

  // 8. Pre-fill quote form from Creations or Layer Cake configurator
  const creationSelect = document.getElementById('creationType');
  const guestsInput = document.getElementById('guests');
  const flavorsInput = document.getElementById('flavorsInput');
  const devisSection = document.getElementById('devis');

  document.querySelectorAll('.select-creation-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (creationSelect && btn.dataset.creation) {
        creationSelect.value = btn.dataset.creation;
      }
      devisSection?.scrollIntoView({ behavior: 'smooth' });
      triggerPop(creationSelect, 'field-flash', 900);
    });
  });

  const applySelectionBtn = document.getElementById('applySelectionBtn');
  const liveApplyBtn = document.getElementById('liveApplyBtn');
  const dockApplyBtn = document.getElementById('dockApplyBtn');

  function applyCakeSelectionToQuote() {
    if (creationSelect) {
      creationSelect.value = 'Layer cake';
    }
    if (guestsInput) {
      guestsInput.value = state.partsLabel;
    }
    if (flavorsInput) {
      flavorsInput.value = `${summaryText.textContent} (${summaryEstimate.textContent})`;
    }
    devisSection?.scrollIntoView({ behavior: 'smooth' });
    triggerPop(flavorsInput, 'field-flash', 950);
  }

  if (applySelectionBtn) applySelectionBtn.addEventListener('click', applyCakeSelectionToQuote);
  if (liveApplyBtn) liveApplyBtn.addEventListener('click', applyCakeSelectionToQuote);
  if (dockApplyBtn) dockApplyBtn.addEventListener('click', applyCakeSelectionToQuote);

  // 9. Quote Form handling
  const quoteForm = document.getElementById('quoteForm');
  const formError = document.getElementById('formError');
  const quoteResult = document.getElementById('quoteResult');
  const resultPreview = document.getElementById('resultPreview');
  const mailtoBtn = document.getElementById('mailtoBtn');
  const copyQuoteBtn = document.getElementById('copyQuoteBtn');

  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formError.setAttribute('hidden', '');

      const firstName = document.getElementById('firstName').value.trim();
      const lastName = document.getElementById('lastName').value.trim();
      const email = document.getElementById('email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const creationType = creationSelect.value;
      const eventDate = document.getElementById('eventDate').value;
      const guests = guestsInput.value.trim();
      const flavors = flavorsInput.value.trim();
      const details = document.getElementById('detailsInput').value.trim();
      const termsAccepted = document.getElementById('termsCheck').checked;

      if (!firstName || !lastName || !email || !phone || !eventDate || !guests) {
        formError.textContent = 'Merci de compléter tous les champs obligatoires (*).';
        formError.removeAttribute('hidden');
        return;
      }

      if (!termsAccepted) {
        formError.textContent = 'Merci de confirmer les conditions de retrait à Onex et d’acompte.';
        formError.removeAttribute('hidden');
        return;
      }

      const recap = [
        `Demande de devis — Erdesia Food`,
        `Client : ${firstName} ${lastName}`,
        `Contact : ${email} · ${phone}`,
        `Création : ${creationType}`,
        `Date de l’événement : ${eventDate}`,
        `Quantité / Parts : ${guests}`,
        flavors ? `Saveurs & décor : ${flavors}` : null,
        details ? `Précisions : ${details}` : null
      ]
        .filter(Boolean)
        .join('\n');

      resultPreview.textContent = recap;
      quoteResult.removeAttribute('hidden');

      const subject = encodeURIComponent(`Demande de devis ${creationType} — ${firstName} ${lastName}`);
      const body = encodeURIComponent(recap);
      mailtoBtn.href = `mailto:erdesiafood@gmail.com?subject=${subject}&body=${body}`;
    });
  }

  if (copyQuoteBtn && resultPreview) {
    copyQuoteBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(resultPreview.textContent);
        copyQuoteBtn.textContent = 'Copié !';
        setTimeout(() => {
          copyQuoteBtn.textContent = 'Copier pour Instagram';
        }, 2200);
      } catch {
        copyQuoteBtn.textContent = 'Sélectionnez le texte ci-dessus';
      }
    });
  }
});
