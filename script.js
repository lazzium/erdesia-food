// Pricing tiers from Erdesia Food's real CHF catalog
const PRICING_TIERS = {
  tier1: {
    note: 'Gâteaux sur 1 étage · Base génoise + fourrage + décor simple',
    rows: [
      { parts: '6 à 8 personnes', price: 'dès CHF 70' },
      { parts: '10 personnes', price: 'dès CHF 85' },
      { parts: '15 personnes', price: 'dès CHF 120' },
      { parts: '20 personnes', price: 'dès CHF 160' },
      { parts: '30 personnes', price: 'dès CHF 230' }
    ]
  },
  tier2fake: {
    note: '2 étages dont 1 factice (le haut est un décor ; parts comptées sur le bas)',
    rows: [
      { parts: '6 à 8 personnes', price: 'dès CHF 110' },
      { parts: '10 à 12 personnes', price: 'dès CHF 125' },
      { parts: '15 personnes', price: 'dès CHF 160' },
      { parts: '20 personnes', price: 'dès CHF 200' },
      { parts: '30 personnes', price: 'dès CHF 270' }
    ]
  },
  tier2real: {
    note: '2 étages entièrement comestibles · Au-delà de 80 parts : sur devis',
    rows: [
      { parts: '40 personnes', price: 'dès CHF 280' },
      { parts: '50 personnes', price: 'dès CHF 335' },
      { parts: '60 personnes', price: 'dès CHF 390' },
      { parts: '70 personnes', price: 'dès CHF 445' },
      { parts: '80 personnes', price: 'dès CHF 495' }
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

  // 5. Layer Cake flavor & supplement configurator state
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

  const TIER_META = {
    tier1: { label: 'Layer Cake · 1 étage', base: 70, twoTiers: false },
    tier2fake: { label: 'Layer Cake · 2 étages (1 factice)', base: 110, twoTiers: true },
    tier2real: { label: 'Layer Cake · 2 étages comestibles', base: 280, twoTiers: true }
  };

  const state = {
    tier: 'tier1',
    genoise: 'Génoise vanille (Inclus)',
    genoiseCost: 0,
    fourrage: 'Crème mascarpone vanille',
    garnitures: [],
    garnitureCost: 0,
    decors: [],
    dietSpecial: false
  };

  const summaryText = document.getElementById('summaryText');
  const summaryEstimate = document.getElementById('summaryEstimate');
  const dietToggle = document.getElementById('dietToggle');
  const liveTierTitle = document.getElementById('liveTierTitle');
  const livePreviewPrice = document.getElementById('livePreviewPrice');
  const livePreviewTags = document.getElementById('livePreviewTags');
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
  let lastEstimateText = '';

  function triggerPop(el, className, duration = 360) {
    if (!el || prefersReducedMotion) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    setTimeout(() => el.classList.remove(className), duration);
  }

  function updateLiveCakePreview(totalMin, animatePrice) {
    const tierInfo = TIER_META[state.tier] || TIER_META.tier1;
    if (liveTierTitle) {
      liveTierTitle.textContent = tierInfo.label;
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
    const garnJoined = state.garnitures.join(' ').toLowerCase();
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
    const decorJoined = state.decors.join(' ').toLowerCase();
    if (decTopper) decTopper.classList.toggle('is-active', decorJoined.includes('topper'));
    if (decMacarons) decMacarons.classList.toggle('is-active', decorJoined.includes('macarons'));
    if (decMeringues) decMeringues.classList.toggle('is-active', decorJoined.includes('meringues'));
    if (decFigurine) decFigurine.classList.toggle('is-active', decorJoined.includes('figurine'));
    if (decPrint) decPrint.classList.toggle('is-active', decorJoined.includes('impression'));

    // Price pill
    const priceLabel = `dès CHF ${totalMin}`;
    if (livePreviewPrice) {
      livePreviewPrice.textContent = priceLabel;
      if (animatePrice && lastEstimateText && lastEstimateText !== `Base ${priceLabel}`) {
        triggerPop(livePreviewPrice, 'is-bumping', 400);
      }
    }

    // Live pills list
    if (livePreviewTags) {
      livePreviewTags.innerHTML = '';
      const addTag = (label, variant = '') => {
        const span = document.createElement('span');
        span.className = `preview-tag${variant ? ` preview-tag--${variant}` : ''}`;
        span.textContent = label.replace(/\s*\([^)]*\)/g, '');
        livePreviewTags.appendChild(span);
      };
      addTag(state.genoise, 'accent');
      addTag(state.fourrage);
      state.garnitures.forEach((g) => addTag(g));
      state.decors.forEach((d) => addTag(d, 'accent'));
      if (state.dietSpecial) {
        addTag('Sans gluten / lactose (+10 %)', 'diet');
      }
    }
  }

  function updateConfiguratorSummary(animatePrice = true) {
    const tierInfo = TIER_META[state.tier] || TIER_META.tier1;
    const parts = [
      tierInfo.twoTiers ? tierInfo.label : null,
      state.genoise,
      state.fourrage
    ].filter(Boolean);

    if (state.garnitures.length) {
      parts.push(`Garnitures : ${state.garnitures.join(', ')}`);
    }
    if (state.decors.length) {
      parts.push(`Décor : ${state.decors.join(', ')}`);
    }
    if (state.dietSpecial) {
      parts.push('Option sans gluten / sans lactose (+10 %)');
    }

    summaryText.textContent = parts.join(' · ');

    const baseMin = tierInfo.base + state.genoiseCost + state.garnitureCost;
    const totalMin = state.dietSpecial ? Math.round(baseMin * 1.1) : baseMin;
    const nextText = `Base dès CHF ${totalMin}`;
    summaryEstimate.textContent = nextText;

    updateLiveCakePreview(totalMin, animatePrice);

    if (animatePrice && lastEstimateText && lastEstimateText !== nextText) {
      triggerPop(summaryEstimate, 'is-bumping', 400);
    }
    lastEstimateText = nextText;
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
          if (group === 'genoise') {
            state.genoise = btn.dataset.value;
            state.genoiseCost = cost;
          } else if (group === 'fourrage') {
            state.fourrage = btn.dataset.value;
          }
        } else {
          btn.classList.toggle('is-selected');
          const selectedBtns = Array.from(groupEl.querySelectorAll('.flavor-option.is-selected'));
          state.garnitures = selectedBtns.map((b) => b.dataset.value);
          state.garnitureCost = selectedBtns.reduce((sum, b) => sum + Number(b.dataset.cost || 0), 0);
        }
        triggerPop(btn, 'is-popping', 280);
        updateConfiguratorSummary(true);
      });
    });
  });

  document.querySelectorAll('.supplement-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('is-selected');
      state.decors = Array.from(document.querySelectorAll('.supplement-chip.is-selected')).map(
        (c) => c.dataset.value
      );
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

  // 6. Pricing tier tabs
  const pricingList = document.getElementById('pricingList');
  function renderPricingTier(tierKey) {
    const tier = PRICING_TIERS[tierKey];
    if (!tier || !pricingList) return;
    pricingList.innerHTML =
      `<p class="pricing-tier-note">${tier.note}</p>` +
      tier.rows
        .map(
          (row, idx) =>
            `<div class="pricing-row row-enter" style="animation-delay:${idx * 45}ms"><span>${row.parts}</span><strong>${row.price}</strong></div>`
        )
        .join('');
  }

  document.querySelectorAll('.pricing-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.pricing-tab').forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      state.tier = tab.dataset.tier || 'tier1';
      renderPricingTier(state.tier);
      updateConfiguratorSummary(true);
    });
  });

  renderPricingTier('tier1');
  updateConfiguratorSummary(false);

  // 7. Pre-fill quote form from Creations or Layer Cake configurator
  const creationSelect = document.getElementById('creationType');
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

  function applyCakeSelectionToQuote() {
    if (creationSelect) {
      creationSelect.value = 'Layer cake';
    }
    if (flavorsInput) {
      flavorsInput.value = summaryText.textContent;
    }
    devisSection?.scrollIntoView({ behavior: 'smooth' });
    triggerPop(flavorsInput, 'field-flash', 950);
  }

  if (applySelectionBtn) {
    applySelectionBtn.addEventListener('click', applyCakeSelectionToQuote);
  }
  if (liveApplyBtn) {
    liveApplyBtn.addEventListener('click', applyCakeSelectionToQuote);
  }

  // 8. Quote Form handling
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
      const guests = document.getElementById('guests').value.trim();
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
