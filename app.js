/* ==========================================================================
   DR. NANCY MAHMOUD — INTERACTIVE ANIMATION & CHOREOGRAPHY ENGINE
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Central Clinic WhatsApp Number — update this single string when the new clinic number arrives!
  const CLINIC_WHATSAPP_NUMBER = '201032831035';
  const DEFAULT_WA_GREETING = encodeURIComponent(
    'مرحباً عيادة د. نانسي محمود، أود الاستفسار عن حجز موعد'
  );

  document.querySelectorAll('[data-clinic-whatsapp]').forEach((link) => {
    link.href = `https://wa.me/${CLINIC_WHATSAPP_NUMBER}?text=${DEFAULT_WA_GREETING}`;
  });

  /* ------------------------------------------------------------------------
     0A. DOUBLE PALETTE ENGINE (FLOATING SIDE SWITCHER: OLIVE / BURGUNDY)
     ------------------------------------------------------------------------ */
  const sidePaletteBtns = Array.from(document.querySelectorAll('[data-palette-choice]'));

  const applyColorPalette = (palette, persist = false) => {
    const isBurgundy = palette === 'burgundy';
    const activeKey = isBurgundy ? 'burgundy' : 'olive';

    if (isBurgundy) {
      document.documentElement.dataset.theme = 'burgundy';
    } else {
      delete document.documentElement.dataset.theme;
    }

    sidePaletteBtns.forEach((btn) => {
      const match = btn.getAttribute('data-palette-choice') === activeKey;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-pressed', String(match));
    });

    if (persist) {
      try {
        localStorage.setItem('nancy-palette', activeKey);
      } catch {}
    }
  };

  applyColorPalette(
    document.documentElement.dataset.theme === 'burgundy' ? 'burgundy' : 'olive',
    false
  );

  sidePaletteBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.getAttribute('data-palette-choice') || 'olive';
      const current =
        document.documentElement.dataset.theme === 'burgundy' ? 'burgundy' : 'olive';
      if (chosen === current) return;
      document.documentElement.classList.add('is-switching-theme');
      applyColorPalette(chosen, true);
      setTimeout(() => {
        document.documentElement.classList.remove('is-switching-theme');
      }, 480);
    });
  });

  /* ------------------------------------------------------------------------
     0. RESPONSIVE MOBILE NAVIGATION MENU
     ------------------------------------------------------------------------ */
  const siteNav = document.getElementById('site-nav');
  const navMenuToggle = document.getElementById('nav-menu-toggle');
  const navLinks = document.getElementById('nav-links');

  if (siteNav && navMenuToggle && navLinks) {
    const closeNavMenu = () => {
      siteNav.classList.remove('is-menu-open');
      navMenuToggle.setAttribute('aria-expanded', 'false');
    };

    navMenuToggle.addEventListener('click', () => {
      const open = siteNav.classList.toggle('is-menu-open');
      navMenuToggle.setAttribute('aria-expanded', String(open));
    });

    navLinks.addEventListener('click', (e) => {
      if (e.target.closest('a')) closeNavMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeNavMenu();
    });

    document.addEventListener('click', (e) => {
      if (!siteNav.contains(e.target)) closeNavMenu();
    });
  }

  /* ------------------------------------------------------------------------
     1. MAGNETIC EDITORIAL CURSOR & SCROLL PROGRESS FALLBACK
     ------------------------------------------------------------------------ */
  const cursor = document.getElementById('cursor-follower');
  const cursorLabel = document.getElementById('cursor-label');

  if (cursor && window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion.matches) {
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        cursor.classList.remove('is-visible', 'is-expanded');
        return;
      }
      cursor.classList.add('is-visible');
      cursor.style.setProperty('--cx', `${e.clientX}px`);
      cursor.style.setProperty('--cy', `${e.clientY}px`);

      const interactiveZone = e.target.closest('[data-cursor]');
      if (interactiveZone) {
        cursor.classList.add('is-expanded');
        cursorLabel.textContent = interactiveZone.getAttribute('data-cursor') || '';
      } else {
        cursor.classList.remove('is-expanded');
        cursorLabel.textContent = '';
      }
    }, { passive: true });
  }

  // Scroll progress fallback for browsers without animation-timeline: scroll()
  if (!CSS.supports('(animation-timeline: scroll()) and (animation-range: entry)')) {
    const progressEl = document.querySelector('.scroll-progress');
    if (progressEl) {
      const updateProgress = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progressEl.style.setProperty('--scroll-ratio', ratio.toFixed(4));
      };
      window.addEventListener('scroll', updateProgress, { passive: true });
      updateProgress();
    }
  }

  /* ------------------------------------------------------------------------
     2. HERO 3-PLANE PARALLAX (MONUMENTAL "N" vs DR. NANCY FOREGROUND CUTOUT)
     ------------------------------------------------------------------------ */
  const hero = document.getElementById('hero-poster');
  if (hero && !prefersReducedMotion.matches) {
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      hero.style.setProperty('--mx', nx.toFixed(3));
      hero.style.setProperty('--my', ny.toFixed(3));
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--mx', '0');
      hero.style.setProperty('--my', '0');
    });

    // Multi-plane scroll parallax inside the hero viewport
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y <= window.innerHeight * 1.2) {
        hero.style.setProperty('--hero-scroll-n', `${(y * 0.24).toFixed(1)}px`);
        hero.style.setProperty('--hero-scroll-fg', `${(y * 0.07).toFixed(1)}px`);
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     3. PAUSEABLE EDITORIAL TICKER (WCAG 2.2.2 Pause, Stop, Hide)
     ------------------------------------------------------------------------ */
  const ticker = document.getElementById('editorial-ticker');
  const tickerBtn = document.getElementById('ticker-pause-btn');
  if (ticker && tickerBtn) {
    tickerBtn.addEventListener('click', () => {
      const paused = ticker.classList.toggle('is-paused');
      tickerBtn.textContent = paused ? '▶' : '❚❚';
      tickerBtn.setAttribute('aria-label', paused ? 'Play scrolling banner' : 'Pause scrolling banner');
    });
  }

  /* ------------------------------------------------------------------------
     4. BOOK FAIR AUTO-MOVING SLIDESHOW & MAIN PORTRAIT (يوميات طبيبة أسنان مسحولة)
     ------------------------------------------------------------------------ */
  const fairViewport = document.getElementById('fair-slideshow-viewport');
  const fairTrack = document.getElementById('fair-slideshow-track');
  const fairPrevBtn = document.getElementById('fair-prev-btn');
  const fairNextBtn = document.getElementById('fair-next-btn');
  const fairPauseBtn = document.getElementById('fair-pause-btn');
  const bookMainImg = document.getElementById('book-main-photo-img');
  const bookMainBtn = document.getElementById('book-main-photo-btn');

  if (fairTrack && fairViewport) {
    const origSlides = Array.from(fairTrack.querySelectorAll('.fair-slide'));
    const count = origSlides.length;

    // Clone slides once after the original set for seamless infinite slideshow looping
    origSlides.forEach((slide) => {
      const clone = slide.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.setAttribute('tabindex', '-1');
      fairTrack.appendChild(clone);
    });

    const allSlides = Array.from(fairTrack.querySelectorAll('.fair-slide'));
    let slideIdx = 0;
    let fairManualPaused = false;
    let fairHoverPaused = false;
    let isWrapping = false;

    const getStepPx = () => {
      if (allSlides.length < 2) return 260;
      return allSlides[1].offsetLeft - allSlides[0].offsetLeft;
    };

    const markActiveSlides = (realIdx) => {
      allSlides.forEach((s, i) => {
        s.classList.toggle('is-current', i % count === realIdx);
      });
    };

    const setMainBookPhoto = (photoSrc) => {
      if (!bookMainImg || !photoSrc) return;
      if (bookMainImg.getAttribute('src') === photoSrc) return;
      bookMainImg.classList.add('is-fading');
      setTimeout(() => {
        bookMainImg.src = photoSrc;
        if (bookMainBtn) bookMainBtn.setAttribute('data-lightbox', photoSrc);
        bookMainImg.classList.remove('is-fading');
      }, 170);
    };

    const moveToSlide = (nextIdx, animate = true) => {
      slideIdx = nextIdx;
      const stepPx = getStepPx();
      if (!animate || prefersReducedMotion.matches) {
        fairTrack.classList.add('no-anim');
      } else {
        fairTrack.classList.remove('no-anim');
      }
      fairTrack.style.setProperty('--fair-x', `${(-slideIdx * stepPx).toFixed(1)}px`);
      markActiveSlides(((slideIdx % count) + count) % count);
    };

    const stepForward = () => {
      if (isWrapping) return;
      moveToSlide(slideIdx + 1, true);
      if (slideIdx >= count) {
        isWrapping = true;
        setTimeout(() => {
          moveToSlide(0, false);
          void fairTrack.offsetWidth;
          isWrapping = false;
        }, 500);
      }
    };

    const stepBackward = () => {
      if (isWrapping) return;
      if (slideIdx <= 0) {
        moveToSlide(count, false);
        void fairTrack.offsetWidth;
        requestAnimationFrame(() => moveToSlide(count - 1, true));
      } else {
        moveToSlide(slideIdx - 1, true);
      }
    };

    // Clicking any slide previews it in the Main Portrait stage (or opens full-res on double/main click)
    fairTrack.addEventListener('click', (e) => {
      const slide = e.target.closest('.fair-slide');
      if (!slide) return;
      const src = slide.getAttribute('data-photo');
      if (src) setMainBookPhoto(src);
    });

    if (fairNextBtn) fairNextBtn.addEventListener('click', stepForward);
    if (fairPrevBtn) fairPrevBtn.addEventListener('click', stepBackward);

    if (fairPauseBtn) {
      fairPauseBtn.addEventListener('click', () => {
        fairManualPaused = !fairManualPaused;
        fairPauseBtn.textContent = fairManualPaused ? '▶' : '❚❚';
        fairPauseBtn.setAttribute(
          'aria-label',
          fairManualPaused ? 'Play Book Fair slideshow' : 'Pause Book Fair slideshow'
        );
      });
    }

    fairViewport.addEventListener('pointerenter', () => {
      fairHoverPaused = true;
    });
    fairViewport.addEventListener('pointerleave', () => {
      fairHoverPaused = false;
    });

    window.addEventListener('resize', () => moveToSlide(slideIdx % count, false), { passive: true });
    markActiveSlides(0);

    // Auto-advance slideshow briskly every 1.15 seconds
    setInterval(() => {
      if (prefersReducedMotion.matches || fairManualPaused || fairHoverPaused) return;
      stepForward();
    }, 1150);
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE STYLE WHITEBOARD ("STICK ON BOARD" + FILTER + DRAG!)
     ------------------------------------------------------------------------ */
  const whiteboard = document.getElementById('atelier-whiteboard');
  const boardGrid = document.getElementById('board-grid');
  const stickerCards = Array.from(document.querySelectorAll('.sticker-card'));
  const repinBtn = document.getElementById('repin-board-btn');
  let topStickerZ = 5;

  const triggerBoardStickAnimation = (cardsToAnimate) => {
    cardsToAnimate.forEach((card, idx) => {
      card.classList.remove('animate-stick', 'is-stuck');
      // Reset custom drag offsets when re-pinning cleanly
      card.style.setProperty('--drag-x', '0px');
      card.style.setProperty('--drag-y', '0px');
      card.dataset.dx = '0';
      card.dataset.dy = '0';

      if (prefersReducedMotion.matches) {
        card.classList.add('is-stuck');
        return;
      }

      // Force reflow so keyframe animation replays cleanly
      void card.offsetWidth;
      card.style.setProperty('--stick-delay', `${idx * 85}ms`);
      card.classList.add('animate-stick', 'is-stuck');
    });
  };

  // Trigger slap-and-stick sequence automatically when user scrolls to the Whiteboard
  if (whiteboard && stickerCards.length) {
    let hasEnteredOnce = false;
    const boardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasEnteredOnce) {
          hasEnteredOnce = true;
          const visible = stickerCards.filter((c) => !c.hidden);
          triggerBoardStickAnimation(visible);
        }
      });
    }, { threshold: 0.14 });
    boardObserver.observe(whiteboard);
  }

  if (repinBtn) {
    repinBtn.addEventListener('click', () => {
      const visible = stickerCards.filter((c) => !c.hidden);
      triggerBoardStickAnimation(visible);
    });
  }

  // Smooth FLIP Randomize / Shuffle Whiteboard Button!
  const randomizeBtn = document.getElementById('randomize-board-btn');
  if (randomizeBtn && boardGrid) {
    randomizeBtn.addEventListener('click', () => {
      randomizeBtn.classList.remove('is-spinning');
      void randomizeBtn.offsetWidth;
      randomizeBtn.classList.add('is-spinning');

      const visibleCards = Array.from(boardGrid.querySelectorAll('.sticker-card')).filter(
        (c) => !c.hidden
      );
      if (visibleCards.length < 2) return;

      // 1. FIRST: Record current screen positions before shuffling DOM
      const firstRects = new Map();
      visibleCards.forEach((card) => {
        firstRects.set(card, card.getBoundingClientRect());
      });

      // 2. Fisher-Yates shuffle ensuring order visibly changes
      const allCards = Array.from(boardGrid.querySelectorAll('.sticker-card'));
      const shuffled = [...allCards];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      // Guarantee first visible card moves if identical by chance
      if (shuffled[0] === allCards[0] && shuffled.length > 1) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      }

      // Apply shuffled DOM order + fresh organic whiteboard tilts & scatter offsets
      shuffled.forEach((card) => {
        const randomTilt = (Math.random() * 7.6 - 3.8).toFixed(2);
        const randomTape = (Math.random() * 10 - 5).toFixed(1);
        const jitterX = (Math.random() * 12 - 6).toFixed(1);
        const jitterY = (Math.random() * 10 - 5).toFixed(1);

        card.classList.remove('animate-stick');
        card.classList.add('is-stuck');
        card.dataset.dx = jitterX;
        card.dataset.dy = jitterY;
        card.style.setProperty('--tilt', `${randomTilt}deg`);
        card.style.setProperty('--tape-rot', `${randomTape}deg`);
        card.style.setProperty('--drag-x', `${jitterX}px`);
        card.style.setProperty('--drag-y', `${jitterY}px`);
        boardGrid.appendChild(card);
      });

      if (prefersReducedMotion.matches) return;

      // 3. LAST & INVERT -> PLAY mid-air lift & re-stick flight!
      visibleCards.forEach((card, idx) => {
        const first = firstRects.get(card);
        const last = card.getBoundingClientRect();
        if (!first || !last) return;

        const dx = first.left - last.left;
        const dy = first.top - last.top;
        const jx = parseFloat(card.dataset.dx || '0');
        const jy = parseFloat(card.dataset.dy || '0');
        const tilt = card.style.getPropertyValue('--tilt') || '0deg';

        card.animate(
          [
            {
              transform: `translate3d(${dx + jx}px, ${dy + jy}px, 0) scale(1) rotate(0deg)`,
              boxShadow: '0 12px 26px rgba(20, 26, 19, 0.15)',
            },
            {
              transform: `translate3d(${(dx + jx) * 0.42}px, ${(dy + jy) * 0.42 - 26}px, 0) scale(1.09) rotate(${parseFloat(tilt) * -1.4}deg)`,
              boxShadow: '0 36px 64px rgba(20, 26, 19, 0.30)',
              offset: 0.48,
            },
            {
              transform: `translate3d(${jx}px, ${jy}px, 0) scale(0.97) rotate(${tilt})`,
              boxShadow: '0 6px 14px rgba(20, 26, 19, 0.2)',
              offset: 0.84,
            },
            {
              transform: `translate3d(${jx}px, ${jy}px, 0) scale(1) rotate(${tilt})`,
              boxShadow: '0 12px 26px rgba(20, 26, 19, 0.15)',
            },
          ],
          {
            duration: 660,
            delay: idx * 24,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          }
        );
      });
    });
  }

  /* ------------------------------------------------------------------------
     5B. DIFFERENT OUTFITS, SAME SPIRIT. — 3D REVOLVING WARDROBE ENGINE
     ------------------------------------------------------------------------ */
  const outfitsViewport = document.getElementById('outfits-3d-viewport');
  const outfitsRing = document.getElementById('outfits-3d-ring');
  const outfitSlots = Array.from(document.querySelectorAll('.outfit-3d-slot'));
  const outfitDots = Array.from(document.querySelectorAll('[data-outfit-jump]'));
  const outfitPrevBtn = document.getElementById('outfit-prev-btn');
  const outfitNextBtn = document.getElementById('outfit-next-btn');
  const outfitWearBtn = document.getElementById('outfit-wear-btn');
  const outfitTitleEl = document.getElementById('outfit-active-title');
  const outfitNotesEl = document.getElementById('outfit-active-notes');

  if (outfitsRing && outfitSlots.length) {
    const totalOutfits = outfitSlots.length;
    const stepDeg = 360 / totalOutfits; // 24deg for 15 outfits
    let activeOutfitIdx = 0;
    let ringDeg = 0;
    let flipTimer = null;
    let manualPauseUntil = 0;
    let isHoveringOutfitRing = false;
    let outfitsInView = true;
    let orbitVel = 0;
    const AUTO_ORBIT_DEG_PER_SEC = 13.5; // ~1.78s per outfit — fluid 3D showroom motion!

    const getOrbitRadius = () => {
      const w = window.innerWidth;
      if (w <= 480) return Math.max(102, Math.round(w * 0.28));
      if (w <= 600) return Math.round(w * 0.33);
      if (w <= 960) return Math.round(w * 0.39);
      if (w <= 1220) return Math.round(w * 0.40);
      return 520;
    };

    const positionOrbitalSlots = () => {
      const w = window.innerWidth;
      const radius = getOrbitRadius();
      const isCompact = w <= 600;
      const fadeFloor = isCompact ? 0.46 : 0.28;
      // Guarantee strict 3D Z-buffer separation INCLUDING full 180-deg flip radius (halfCardW)
      // so the flipping front card NEVER touches or clips against adjacent neighbor cards!
      const zDepth = Math.max(radius * 0.82, isCompact ? 290 : 340);
      const flipClearZ = isCompact ? 86 : (w <= 960 ? 118 : 146);
      const tiltScale = isCompact ? 0.21 : 0.25;

      outfitSlots.forEach((slot, idx) => {
        const baseDeg = idx * stepDeg + ringDeg;
        // Normalize angle into [-180, 180]
        let normDeg = ((baseDeg + 180) % 360 + 360) % 360 - 180;
        const rad = (normDeg * Math.PI) / 180;

        // Smooth cosine pedestal: front card sits at z=0 while neighbors sit >= flipClearZ behind its rotation sphere
        const focusLinear = Math.max(0, 1 - Math.abs(normDeg) / stepDeg);
        const smoothFocus = 0.5 - 0.5 * Math.cos(focusLinear * Math.PI);
        const neighborRecess = (1 - smoothFocus) * flipClearZ;

        const x = Math.sin(rad) * radius;
        const z = (Math.cos(rad) - 1) * zDepth - neighborRecess;
        // Gentle inward studio tilt facing the viewer (never > 45deg so zero mirroring!)
        const ry = normDeg * tiltScale;
        const depthFactor = (Math.cos(rad) + 1) / 2; // 1 at front, 0 at far back
        const opacity = depthFactor <= fadeFloor
          ? 0
          : Math.min(1, Math.pow((depthFactor - fadeFloor) / (1 - fadeFloor), 1.08));

        slot.style.setProperty('--orb-x', `${x.toFixed(1)}px`);
        slot.style.setProperty('--orb-z', `${z.toFixed(1)}px`);
        slot.style.setProperty('--orb-ry', `${ry.toFixed(1)}deg`);
        slot.style.setProperty('--orb-opacity', opacity.toFixed(3));
        slot.style.zIndex = String(Math.round(10 + depthFactor * 60));
        // Rear-hemisphere cards fade cleanly behind the couture rack and never steal clicks
        slot.style.pointerEvents = opacity < 0.14 ? 'none' : 'auto';
      });
    };

    const syncOutfitMetaOnly = () => {
      const currentSlot = outfitSlots[activeOutfitIdx];
      const isWorn = currentSlot?.classList.contains('is-worn');

      outfitSlots.forEach((slot, idx) => {
        slot.classList.toggle('is-front', idx === activeOutfitIdx);
        if (idx !== activeOutfitIdx) {
          slot.classList.remove('is-worn');
        }
      });

      outfitDots.forEach((dot, idx) => {
        const active = idx === activeOutfitIdx;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });

      if (currentSlot && outfitTitleEl && outfitNotesEl) {
        outfitTitleEl.textContent = currentSlot.dataset.title || '';
        outfitNotesEl.textContent = currentSlot.dataset.notes || '';
      }

      if (outfitWearBtn) {
        outfitWearBtn.textContent = isWorn
          ? 'Show Outfit Flat-Lay'
          : 'Wear on Dr. Nancy';
      }
    };

    const syncOutfitDeckUI = () => {
      syncOutfitMetaOnly();
      positionOrbitalSlots();
    };

    const pauseAutoOrbitForInteraction = (holdMs = 4200) => {
      orbitVel = 0;
      outfitsRing.classList.remove('is-auto-orbiting');
      manualPauseUntil = performance.now() + holdMs;
    };

    const spinToOutfit = (targetIdx, autoWearOnArrive = false, holdMs = 4400) => {
      clearTimeout(flipTimer);
      pauseAutoOrbitForInteraction(holdMs);
      const normalizedTarget = ((targetIdx % totalOutfits) + totalOutfits) % totalOutfits;

      // Shortest angular delta so the 3D carousel always spins continuously in the natural direction
      const desiredMod = (-normalizedTarget * stepDeg) % 360;
      const currentMod = ringDeg % 360;
      let delta = desiredMod - currentMod;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;

      ringDeg += delta;
      activeOutfitIdx = normalizedTarget;

      // Reset front card to garment during spin if autoWearOnArrive will flip it dramatically on arrival
      if (autoWearOnArrive) {
        outfitSlots[activeOutfitIdx].classList.remove('is-worn');
        syncOutfitDeckUI();
        const delay = Math.abs(delta) < 5 ? 30 : 390;
        flipTimer = setTimeout(() => {
          outfitSlots[activeOutfitIdx].classList.add('is-worn');
          syncOutfitDeckUI();
        }, prefersReducedMotion.matches ? 0 : delay);
      } else {
        syncOutfitDeckUI();
      }
    };

    // Clicking any card on the 3D wheel:
    // - If orbiting side card -> spins wheel to bring it front AND flips to reveal Dr. Nancy wearing it!
    // - If already front card -> toggles 180° flip between Outfit Flat-Lay and Dr. Nancy wearing it!
    outfitSlots.forEach((slot, idx) => {
      const btn = slot.querySelector('.outfit-card-btn');
      if (!btn) return;
      btn.addEventListener('click', () => {
        if (suppressClickAfterDrag) return;
        if (idx !== activeOutfitIdx) {
          spinToOutfit(idx, true, 4800);
        } else {
          // Snap cleanly to exact 0deg slot angle if clicked mid-orbit!
          const willWear = !slot.classList.contains('is-worn');
          spinToOutfit(idx, false, willWear ? 4800 : 1800);
          slot.classList.toggle('is-worn', willWear);
          syncOutfitDeckUI();
        }
      });
    });

    // Quick-jump pill tabs
    outfitDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-outfit-jump') || '0', 10);
        spinToOutfit(idx, true, 4800);
      });
    });

    if (outfitPrevBtn) {
      outfitPrevBtn.addEventListener('click', () => {
        spinToOutfit(activeOutfitIdx - 1, false, 2400);
      });
    }

    if (outfitNextBtn) {
      outfitNextBtn.addEventListener('click', () => {
        spinToOutfit(activeOutfitIdx + 1, false, 2400);
      });
    }

    if (outfitWearBtn) {
      outfitWearBtn.addEventListener('click', () => {
        const currentSlot = outfitSlots[activeOutfitIdx];
        if (!currentSlot) return;
        const willWear = !currentSlot.classList.contains('is-worn');
        spinToOutfit(activeOutfitIdx, false, willWear ? 4800 : 1800);
        currentSlot.classList.toggle('is-worn', willWear);
        syncOutfitDeckUI();
      });
    }

    // Horizontal pointer drag / touch swipe to physically spin the 3D wardrobe ring!
    let ringDragging = false;
    let dragStartX = 0;
    let dragStartDeg = 0;
    let suppressClickAfterDrag = false;

    if (outfitsViewport) {
      outfitsViewport.addEventListener('pointerdown', (e) => {
        ringDragging = true;
        suppressClickAfterDrag = false;
        pauseAutoOrbitForInteraction(2600);
        dragStartX = e.clientX;
        dragStartDeg = ringDeg;
      });

      outfitsRing.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') {
          isHoveringOutfitRing = true;
        }
      });

      outfitsRing.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse') {
          isHoveringOutfitRing = false;
        }
      });

      window.addEventListener('pointermove', (e) => {
        if (!ringDragging) return;
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 8) {
          suppressClickAfterDrag = true;
          outfitsRing.classList.add('is-dragging');
          ringDeg = dragStartDeg + dx * 0.22;
          positionOrbitalSlots();
        }
      }, { passive: true });

      const finishRingDrag = () => {
        if (!ringDragging) return;
        ringDragging = false;
        outfitsRing.classList.remove('is-dragging');
        if (suppressClickAfterDrag) {
          const nearestSlot = Math.round(-ringDeg / stepDeg);
          spinToOutfit(nearestSlot, false, 2400);
          setTimeout(() => {
            suppressClickAfterDrag = false;
          }, 60);
        }
      };

      window.addEventListener('pointerup', finishRingDrag);
      window.addEventListener('pointercancel', finishRingDrag);
    }

    // Pre-decode backface portrait textures during idle time so the first 180° flip never hitches mid-turn
    const warmOutfitBackfaces = () => {
      outfitSlots.forEach((slot) => {
        slot.querySelectorAll('img').forEach((img) => {
          img.loading = 'eager';
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {});
          }
        });
      });
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(warmOutfitBackfaces, { timeout: 1500 });
    } else {
      setTimeout(warmOutfitBackfaces, 500);
    }

    // Continuous 60/120fps 3D Showroom Auto-Rotation (pauses smoothly on card hover, drag, or wear-reveal!)
    const outfitsSection = document.getElementById('outfits');
    if (outfitsSection && 'IntersectionObserver' in window) {
      const outfitsVisIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          outfitsInView = entry.isIntersecting;
        });
      }, { rootMargin: '220px 0px' });
      outfitsVisIO.observe(outfitsSection);
    }

    let lastOrbitTs = performance.now();
    const tickOutfitAutoOrbit = (now) => {
      const dt = Math.min(0.06, Math.max(0.001, (now - lastOrbitTs) / 1000));
      lastOrbitTs = now;

      const canAutoSpin =
        outfitsInView &&
        !ringDragging &&
        !isHoveringOutfitRing &&
        now >= manualPauseUntil &&
        !prefersReducedMotion.matches &&
        !document.hidden;

      if (canAutoSpin) {
        const frontSlot = outfitSlots[activeOutfitIdx];
        // If a card was left flipped to Dr. Nancy, gently flip it back to flat-lay before resuming rotation
        if (frontSlot && frontSlot.classList.contains('is-worn')) {
          frontSlot.classList.remove('is-worn');
          syncOutfitMetaOnly();
          manualPauseUntil = now + 520;
        } else {
          orbitVel += (AUTO_ORBIT_DEG_PER_SEC - orbitVel) * Math.min(1, dt * 5.2);
        }
      } else {
        orbitVel += (0 - orbitVel) * Math.min(1, dt * 18);
      }

      if (orbitVel > 0.08 && !ringDragging && now >= manualPauseUntil) {
        outfitsRing.classList.add('is-auto-orbiting');
        ringDeg -= orbitVel * dt;
        positionOrbitalSlots();

        const nearestIdx = ((Math.round(-ringDeg / stepDeg) % totalOutfits) + totalOutfits) % totalOutfits;
        if (nearestIdx !== activeOutfitIdx) {
          activeOutfitIdx = nearestIdx;
          syncOutfitMetaOnly();
        }
      } else if (!ringDragging && outfitsRing.classList.contains('is-auto-orbiting')) {
        orbitVel = 0;
        outfitsRing.classList.remove('is-auto-orbiting');
      }

      window.requestAnimationFrame(tickOutfitAutoOrbit);
    };

    window.addEventListener('resize', positionOrbitalSlots, { passive: true });
    syncOutfitDeckUI();
    window.requestAnimationFrame(tickOutfitAutoOrbit);
  }

  /* ------------------------------------------------------------------------
     5C. GOLDEN ERA HERITAGE PHOTOSHOOT ("زمن الفن الجميل")
         Proximity-Triggered Umm Kulthum («سيرة الحب») + 1964 Vinyl Turntable
         + WebAudio Tube Visualizer + 3D Darkroom Stack + 35mm Sprocket Reel
     ------------------------------------------------------------------------ */
  const vintageSection = document.getElementById('vintage-session');
  const turntableConsole = document.getElementById('turntable-console');
  const vinylDisc = document.getElementById('vinyl-disc');
  const vinylPlayBtn = document.getElementById('vinyl-play-btn');
  const vinylPlayIcon = document.getElementById('vinyl-play-icon');
  const vinylPlayLabel = document.getElementById('vinyl-play-label');
  const vinylStatusNote = document.getElementById('vinyl-status-note');
  const ummAudio = document.getElementById('umm-audio');
  const tubeBars = Array.from(document.querySelectorAll('#tube-visualizer .tube-bar'));

  const darkroomDeck = document.getElementById('darkroom-deck');
  const darkroomPrevBtn = document.getElementById('darkroom-prev-btn');
  const darkroomNextBtn = document.getElementById('darkroom-next-btn');
  const darkroomAutoplayBtn = document.getElementById('darkroom-autoplay-btn');
  const darkroomProgressFill = document.getElementById('darkroom-progress-fill');
  const darkroomCounter = document.getElementById('darkroom-counter');
  const filmStripOuter = document.getElementById('film-strip-outer');
  const filmFrameBtns = Array.from(document.querySelectorAll('.film-frame-btn'));

  if (vintageSection && ummAudio) {
    const vintageFrames = [
      {
        src: 'assets/photoshoot/vintage-01.jpg',
        caption: 'Golden Era Cairo I — Antique Radio & Candlestick Telephone',
      },
      {
        src: 'assets/photoshoot/vintage-02.jpg',
        caption: 'Golden Era Cairo II — Birdcage Veil & Morning Porcelain Cup',
      },
      {
        src: 'assets/photoshoot/vintage-03.jpg',
        caption: 'Golden Era Cairo III — Classic Arabic Broadsheet by Mashrabiya',
      },
      {
        src: 'assets/photoshoot/vintage-04.jpg',
        caption: 'Golden Era Cairo IV — Pearl-Button Noir Silhouette',
      },
      {
        src: 'assets/photoshoot/vintage-05.jpg',
        caption: 'Golden Era Cairo V — Lace Salon & Wooden Radio Study',
      },
      {
        src: 'assets/photoshoot/vintage-06.jpg',
        caption: 'Golden Era Cairo VI — Behind the Vintage Film Lens',
      },
      {
        src: 'assets/photoshoot/vintage-07.jpg',
        caption: 'Golden Era Cairo VII — Afternoon Salon Reading',
      },
      {
        src: 'assets/photoshoot/vintage-08.jpg',
        caption: 'Golden Era Cairo VIII — Chiaroscuro Rangefinder Portrait',
      },
      {
        src: 'assets/photoshoot/vintage-09.jpg',
        caption: 'Golden Era Cairo IX — Golden-Hour Veil Close-Up',
      },
      {
        src: 'assets/photoshoot/vintage-10.jpg',
        caption: 'Golden Era Cairo X — Crimson Salon Silhouette',
      },
      {
        src: 'assets/photoshoot/vintage-11.jpg',
        caption: 'Golden Era Cairo XI — Joyful Cinema Frame',
      },
      {
        src: 'assets/photoshoot/vintage-12.jpg',
        caption: 'Golden Era Cairo XII — Gilded Mirror Reflection',
      },
      {
        src: 'assets/photoshoot/vintage-13.jpg',
        caption: 'Golden Era Cairo XIII — Classic Salon Finale',
      },
    ];

    // Preload all 13 photoshoot portraits into browser image cache for zero-flicker 3D card deals
    vintageFrames.forEach((frame) => {
      const pre = new Image();
      pre.src = frame.src;
    });

    const findCardByPos = (pos) =>
      darkroomDeck?.querySelector(`.darkroom-card[data-stack-pos="${pos}"]`);

    let deckOrder = darkroomDeck
      ? [
          findCardByPos('front'),
          findCardByPos('back-1'),
          findCardByPos('back-2'),
          findCardByPos('hidden'),
        ].filter(Boolean)
      : [];

    let activeVintageIdx = 0;
    let darkroomManualPaused = false;
    let pendingRecycle = null;
    let recycleTimer = null;
    const AUTO_EXPOSURE_MS = 2250;
    let exposureElapsed = AUTO_EXPOSURE_MS * 0.45;
    let lastExposureTs = null;

    const assignCardImage = (cardEl, frameIdx, isFront = false) => {
      if (!cardEl) return;
      const img = cardEl.querySelector('img');
      const total = vintageFrames.length;
      const norm = ((frameIdx % total) + total) % total;
      const frame = vintageFrames[norm];
      if (!img || !frame) return;
      if (img.getAttribute('data-frame-idx') !== String(norm)) {
        img.src = frame.src;
        img.setAttribute('data-frame-idx', String(norm));
      }
      img.alt = isFront ? frame.caption : '';
    };

    const syncReelAndCounter = (scrollReel = true) => {
      const total = vintageFrames.length;
      if (darkroomCounter) {
        darkroomCounter.textContent = `${String(activeVintageIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }
      filmFrameBtns.forEach((btn, idx) => {
        const active = idx === activeVintageIdx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
        if (active && scrollReel && filmStripOuter) {
          const targetLeft =
            btn.offsetLeft - filmStripOuter.clientWidth / 2 + btn.offsetWidth / 2;
          filmStripOuter.scrollTo({
            left: Math.max(0, targetLeft),
            behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
          });
        }
      });
    };

    const dealToVintageFrame = (nextIdx, direction = 1, scrollReel = true) => {
      const total = vintageFrames.length;
      const targetIdx = ((nextIdx % total) + total) % total;
      if (targetIdx === activeVintageIdx || deckOrder.length < 4) return;

      // Finalize any still-exiting card immediately so rapid transitions never collide
      if (pendingRecycle) {
        clearTimeout(recycleTimer);
        pendingRecycle();
      }

      activeVintageIdx = targetIdx;
      exposureElapsed = 0;
      if (darkroomProgressFill) {
        darkroomProgressFill.style.setProperty('--dr-prog', '0');
      }

      // Ensure incoming cards carry the exact target sequence before 3D deal starts
      assignCardImage(deckOrder[1], activeVintageIdx, true);
      assignCardImage(deckOrder[2], activeVintageIdx + 1, false);
      assignCardImage(deckOrder[3], activeVintageIdx + 2, false);

      const exiting = deckOrder.shift();
      const newFront = deckOrder[0];
      const newBack1 = deckOrder[1];
      const newBack2 = deckOrder[2];
      deckOrder.push(exiting);

      exiting.style.setProperty('--dr-rx', '0deg');
      exiting.style.setProperty('--dr-ry', '0deg');
      exiting.setAttribute('data-stack-pos', direction >= 0 ? 'exit-left' : 'exit-right');
      exiting.setAttribute('tabindex', '-1');
      exiting.setAttribute('aria-hidden', 'true');
      exiting.removeAttribute('data-cursor');
      exiting.removeAttribute('aria-label');

      newFront.setAttribute('data-stack-pos', 'front');
      newFront.removeAttribute('tabindex');
      newFront.removeAttribute('aria-hidden');
      newFront.setAttribute('data-cursor', 'ENLARGE ✦');
      newFront.setAttribute('aria-label', 'Enlarge active Golden Era photoshoot portrait');

      newBack1.setAttribute('data-stack-pos', 'back-1');
      newBack1.setAttribute('tabindex', '-1');
      newBack1.setAttribute('aria-hidden', 'true');

      newBack2.setAttribute('data-stack-pos', 'back-2');
      newBack2.setAttribute('tabindex', '-1');
      newBack2.setAttribute('aria-hidden', 'true');

      syncReelAndCounter(scrollReel);

      const finalizeExit = () => {
        pendingRecycle = null;
        exiting.classList.add('is-instant');
        exiting.setAttribute('data-stack-pos', 'hidden');
        assignCardImage(exiting, activeVintageIdx + 3, false);
        void exiting.offsetWidth;
        exiting.classList.remove('is-instant');
      };

      if (prefersReducedMotion.matches) {
        finalizeExit();
      } else {
        pendingRecycle = finalizeExit;
        recycleTimer = setTimeout(finalizeExit, 910);
      }
    };

    filmFrameBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-vintage-idx') || '0', 10);
        const dir = idx >= activeVintageIdx ? 1 : -1;
        dealToVintageFrame(idx, dir, true);
      });
    });

    if (darkroomPrevBtn) {
      darkroomPrevBtn.addEventListener('click', () => dealToVintageFrame(activeVintageIdx - 1, -1, true));
    }
    if (darkroomNextBtn) {
      darkroomNextBtn.addEventListener('click', () => dealToVintageFrame(activeVintageIdx + 1, 1, true));
    }
    if (darkroomAutoplayBtn) {
      darkroomAutoplayBtn.addEventListener('click', () => {
        darkroomManualPaused = !darkroomManualPaused;
        darkroomAutoplayBtn.textContent = darkroomManualPaused ? '▶' : '❚❚';
        darkroomAutoplayBtn.setAttribute(
          'aria-label',
          darkroomManualPaused
            ? 'Resume automatic photoshoot transitions'
            : 'Pause automatic photoshoot transitions'
        );
      });
    }

    // Subtle 3D tilt on whichever card is currently at front + click to open full-res lightbox
    if (darkroomDeck) {
      if (!prefersReducedMotion.matches) {
        darkroomDeck.addEventListener('pointermove', (e) => {
          const front = findCardByPos('front');
          if (!front) return;
          const rect = front.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          front.style.setProperty('--dr-ry', `${(nx * 8).toFixed(2)}deg`);
          front.style.setProperty('--dr-rx', `${(-ny * 8).toFixed(2)}deg`);
        }, { passive: true });

        darkroomDeck.addEventListener('pointerleave', () => {
          const front = findCardByPos('front');
          if (!front) return;
          front.style.setProperty('--dr-ry', '0deg');
          front.style.setProperty('--dr-rx', '0deg');
        });
      }

      darkroomDeck.addEventListener('click', (e) => {
        const front = e.target.closest('.darkroom-card[data-stack-pos="front"]');
        if (!front) return;
        front.blur();
        const lb = document.getElementById('photo-lightbox');
        const lbImg = document.getElementById('lightbox-img');
        const lbCap = document.getElementById('lightbox-caption');
        const current = vintageFrames[activeVintageIdx];
        if (lb && lbImg && current) {
          lbImg.src = current.src;
          lbImg.alt = current.caption;
          if (lbCap) lbCap.textContent = current.caption;
          lb.showModal();
        }
      });
    }

    // --- Scroll-Proximity Umm Kulthum Audio + Soft Salon Volume + WebAudio Spectrum ---
    const TARGET_VOLUME = 0.22;
    let isNearVintage = false;
    let userPausedManual = false;
    let awaitingGestureInZone = false;
    let audioPrimed = false;
    let fadeRafId = null;

    let audioCtx = null;
    let analyserNode = null;
    let freqData = null;
    let mediaSourceConnected = false;
    let vizRafId = null;

    const ensureWebAudioAnalyser = () => {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) {
        try {
          audioCtx = new AudioCtx();
        } catch {
          return;
        }
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().then(() => {
          connectMediaSourceIfRunning();
        }).catch(() => {});
      } else {
        connectMediaSourceIfRunning();
      }
    };

    const connectMediaSourceIfRunning = () => {
      if (!audioCtx || mediaSourceConnected || audioCtx.state !== 'running') return;
      try {
        const source = audioCtx.createMediaElementSource(ummAudio);
        analyserNode = audioCtx.createAnalyser();
        analyserNode.fftSize = 64;
        analyserNode.smoothingTimeConstant = 0.78;
        source.connect(analyserNode);
        analyserNode.connect(audioCtx.destination);
        freqData = new Uint8Array(analyserNode.frequencyBinCount);
        mediaSourceConnected = true;
      } catch {
        // Ignore if already routed
      }
    };

    const renderTubeBars = (ts) => {
      const playing = !ummAudio.paused && ummAudio.volume > 0.01;
      if (!playing) {
        tubeBars.forEach((bar) => {
          bar.style.height = '5px';
        });
        vizRafId = null;
        return;
      }

      if (analyserNode && freqData && mediaSourceConnected && !prefersReducedMotion.matches) {
        analyserNode.getByteFrequencyData(freqData);
        tubeBars.forEach((bar, i) => {
          const bin = freqData[Math.min(freqData.length - 1, i + 1)] || 0;
          const h = Math.max(5, Math.round((bin / 255) * 28));
          bar.style.height = `${h}px`;
        });
      } else if (!prefersReducedMotion.matches) {
        const t = ts * 0.0045;
        const normVol = Math.min(1, ummAudio.volume / TARGET_VOLUME);
        tubeBars.forEach((bar, i) => {
          const wave =
            Math.sin(t + i * 0.55) * 0.45 +
            Math.sin(t * 1.7 - i * 0.35) * 0.35 +
            0.5;
          const h = Math.max(5, Math.min(28, Math.round(5 + wave * 20 * normVol)));
          bar.style.height = `${h}px`;
        });
      }

      vizRafId = requestAnimationFrame(renderTubeBars);
    };

    const startVisualizerLoop = () => {
      if (!vizRafId) {
        vizRafId = requestAnimationFrame(renderTubeBars);
      }
    };

    const syncTurntableUI = (isPlaying) => {
      if (turntableConsole) turntableConsole.classList.toggle('is-playing', isPlaying);
      if (vinylPlayBtn) {
        vinylPlayBtn.setAttribute('aria-pressed', String(isPlaying));
        vinylPlayBtn.classList.toggle('is-awaiting-gesture', awaitingGestureInZone && !isPlaying);
      }
      if (vinylPlayIcon) vinylPlayIcon.textContent = isPlaying ? '❚❚' : '♪';
      if (vinylPlayLabel) {
        vinylPlayLabel.textContent = isPlaying
          ? 'Pause Umm Kulthum'
          : awaitingGestureInZone
            ? 'Tap to Play Umm Kulthum'
            : 'Play Umm Kulthum';
      }
      if (vinylStatusNote) {
        if (isPlaying) {
          vinylStatusNote.textContent = 'Now spinning · «سيرة الحب» (1964 Vinyl)';
        } else if (awaitingGestureInZone) {
          vinylStatusNote.textContent = 'Tap anywhere or press the record to start the music';
        } else if (userPausedManual) {
          vinylStatusNote.textContent = 'Audio paused · Click record or button to resume';
        } else {
          vinylStatusNote.textContent = 'Plays automatically as you enter this chapter';
        }
      }
    };

    const fadeAudioTo = (targetVol, durationMs, pauseOnZero = false) => {
      if (fadeRafId) cancelAnimationFrame(fadeRafId);
      const startVol = ummAudio.volume;
      const startTs = performance.now();

      const step = (now) => {
        const p = durationMs > 0 ? Math.min(1, (now - startTs) / durationMs) : 1;
        const eased = 1 - Math.pow(1 - p, 2);
        const nextVol = Math.min(1, Math.max(0, startVol + (targetVol - startVol) * eased));
        ummAudio.volume = nextVol;

        if (p < 1) {
          fadeRafId = requestAnimationFrame(step);
        } else {
          fadeRafId = null;
          if (pauseOnZero && targetVol <= 0.005) {
            ummAudio.pause();
            syncTurntableUI(false);
          }
        }
      };

      fadeRafId = requestAnimationFrame(step);
    };

    const startProximityPlayback = (fromDirectButton = false) => {
      if (fromDirectButton) {
        userPausedManual = false;
      }
      if (userPausedManual) return;

      ummAudio.muted = false;
      if (ummAudio.paused) {
        ummAudio.volume = 0.015;
      }

      const playPromise = ummAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            audioPrimed = true;
            awaitingGestureInZone = false;
            ensureWebAudioAnalyser();
            syncTurntableUI(true);
            fadeAudioTo(TARGET_VOLUME, 1050, false);
            startVisualizerLoop();
          })
          .catch(() => {
            // Browser blocked unprompted autoplay because zero user gestures have happened yet
            awaitingGestureInZone = true;
            syncTurntableUI(false);
          });
      }
    };

    const toggleManualVinyl = () => {
      ensureWebAudioAnalyser();
      if (!ummAudio.paused && ummAudio.volume > 0.02) {
        userPausedManual = true;
        awaitingGestureInZone = false;
        fadeAudioTo(0, 420, true);
        syncTurntableUI(false);
      } else {
        startProximityPlayback(true);
      }
    };

    if (vinylPlayBtn) {
      vinylPlayBtn.addEventListener('click', toggleManualVinyl);
    }
    if (vinylDisc) {
      vinylDisc.addEventListener('click', toggleManualVinyl);
      vinylDisc.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleManualVinyl();
        }
      });
    }

    // Unlock audio smoothly on first user interaction anywhere on the page
    const handleGlobalGestureUnlock = (e) => {
      if (e.target && (e.target.closest('#vinyl-play-btn') || e.target.closest('#vinyl-disc'))) {
        return;
      }

      if (isNearVintage && !userPausedManual && ummAudio.paused) {
        startProximityPlayback(false);
        return;
      }

      if (!audioPrimed && ummAudio.paused) {
        const prevTime = ummAudio.currentTime;
        ummAudio.muted = true;
        ummAudio.volume = 0;
        const p = ummAudio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            audioPrimed = true;
            if (!isNearVintage || userPausedManual) {
              ummAudio.pause();
              ummAudio.currentTime = prevTime;
            }
            ummAudio.muted = false;
            ensureWebAudioAnalyser();
          }).catch(() => {
            ummAudio.muted = false;
          });
        }
      }
    };

    document.addEventListener('pointerdown', handleGlobalGestureUnlock, { passive: true });
    document.addEventListener('keydown', handleGlobalGestureUnlock, { passive: true });
    document.addEventListener('touchstart', handleGlobalGestureUnlock, { passive: true });

    // Scroll-Proximity Observer: starts Umm Kulthum as user scrolls within 180px of #vintage-session
    const vintageProximityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            isNearVintage = true;
            if (!userPausedManual) {
              startProximityPlayback(false);
            }
          } else {
            isNearVintage = false;
            awaitingGestureInZone = false;
            if (!ummAudio.paused) {
              fadeAudioTo(0, 820, true);
            } else {
              syncTurntableUI(false);
            }
          }
        });
      },
      {
        rootMargin: '180px 0px',
        threshold: [0, 0.08],
      }
    );
    vintageProximityObserver.observe(vintageSection);

    // Continuous 60fps auto-exposure & 3D stack shuffle loop (never stalls on passive mouse hover!)
    const tickDarkroomAutoplay = (ts) => {
      if (lastExposureTs === null) lastExposureTs = ts;
      const dt = Math.min(80, ts - lastExposureTs);
      lastExposureTs = ts;

      const lbOpen = Boolean(document.getElementById('photo-lightbox')?.open);
      if (isNearVintage && !darkroomManualPaused && !lbOpen && !prefersReducedMotion.matches) {
        exposureElapsed += dt;
        const ratio = Math.min(1, exposureElapsed / AUTO_EXPOSURE_MS);
        if (darkroomProgressFill) {
          darkroomProgressFill.style.setProperty('--dr-prog', ratio.toFixed(4));
        }
        if (exposureElapsed >= AUTO_EXPOSURE_MS) {
          dealToVintageFrame(activeVintageIdx + 1, 1, true);
        }
      }

      requestAnimationFrame(tickDarkroomAutoplay);
    };
    requestAnimationFrame(tickDarkroomAutoplay);
  }

  // Physical Drag-and-Restick on the Whiteboard!
  stickerCards.forEach((card) => {
    let startX = 0;
    let startY = 0;
    let baseDx = 0;
    let baseDy = 0;
    let dragging = false;

    card.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      topStickerZ += 1;
      card.style.zIndex = String(topStickerZ);
      card.classList.add('is-dragging');
      card.setPointerCapture(e.pointerId);

      startX = e.clientX;
      startY = e.clientY;
      baseDx = parseFloat(card.dataset.dx || '0');
      baseDy = parseFloat(card.dataset.dy || '0');
    });

    card.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const nx = baseDx + (e.clientX - startX);
      const ny = baseDy + (e.clientY - startY);
      card.dataset.dx = String(nx);
      card.dataset.dy = String(ny);
      card.style.setProperty('--drag-x', `${nx.toFixed(1)}px`);
      card.style.setProperty('--drag-y', `${ny.toFixed(1)}px`);
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('is-dragging');
    };

    card.addEventListener('pointerup', endDrag);
    card.addEventListener('pointercancel', endDrag);
  });

  /* ------------------------------------------------------------------------
     6. CLINICAL BEFORE & AFTER DRAG SLIDER + CASE SWITCHER
     ------------------------------------------------------------------------ */
  const baViewport = document.getElementById('ba-viewport');
  const baSliderInput = document.getElementById('ba-slider-input');
  const baBeforeImg = document.getElementById('ba-before-img');
  const baAfterImg = document.getElementById('ba-after-img');
  const specTreatment = document.getElementById('spec-treatment');
  const specShade = document.getElementById('spec-shade');
  const specTimeline = document.getElementById('spec-timeline');
  const caseTabs = Array.from(document.querySelectorAll('.case-tab-btn'));

  const setSplitPercentage = (pct) => {
    const clamped = Math.min(98, Math.max(2, pct));
    if (baViewport) baViewport.style.setProperty('--split', `${clamped.toFixed(2)}%`);
    if (baSliderInput) baSliderInput.value = String(Math.round(clamped));
  };

  if (baViewport) {
    let draggingSlider = false;

    const updateFromClientX = (clientX) => {
      const rect = baViewport.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setSplitPercentage(pct);
    };

    baViewport.addEventListener('pointerdown', (e) => {
      draggingSlider = true;
      baViewport.classList.add('is-dragging');
      baViewport.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });

    baViewport.addEventListener('pointermove', (e) => {
      if (!draggingSlider) return;
      updateFromClientX(e.clientX);
    });

    const stopSliderDrag = () => {
      draggingSlider = false;
      baViewport.classList.remove('is-dragging');
    };

    baViewport.addEventListener('pointerup', stopSliderDrag);
    baViewport.addEventListener('pointercancel', stopSliderDrag);
  }

  if (baSliderInput) {
    baSliderInput.addEventListener('input', () => {
      setSplitPercentage(parseFloat(baSliderInput.value));
    });
  }

  // Case Switching with smooth reveal sweep
  caseTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      caseTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      if (baBeforeImg) baBeforeImg.src = tab.dataset.before;
      if (baAfterImg) baAfterImg.src = tab.dataset.after;
      if (specTreatment) specTreatment.textContent = tab.dataset.treatment;
      if (specShade) specShade.textContent = tab.dataset.shade;
      if (specTimeline) specTimeline.textContent = tab.dataset.timeline;

      // Gentle animated sweep 32% -> 50% so the user immediately sees the Before/After wipe
      if (!prefersReducedMotion.matches) {
        let start = null;
        const animateWipe = (ts) => {
          if (!start) start = ts;
          const p = Math.min(1, (ts - start) / 420);
          const eased = 1 - Math.pow(1 - p, 3);
          setSplitPercentage(32 + eased * 18);
          if (p < 1) requestAnimationFrame(animateWipe);
        };
        requestAnimationFrame(animateWipe);
      } else {
        setSplitPercentage(50);
      }
    });
  });

  /* ------------------------------------------------------------------------
     6B. REVOLVING ANNULAR PHOTO WHEEL (CONTINUOUS SPIN + HOVER PAUSE!)
     ------------------------------------------------------------------------ */
  const wheelSvg = document.getElementById('revolving-wheel-svg');
  const wheelRoot = document.getElementById('wheel-slices-root');
  const wedgePathEl = document.getElementById('annular-wedge-path');
  const wheelMomentReveal = document.getElementById('wheel-moment-reveal');
  const wheelMomentKicker = document.getElementById('wheel-moment-kicker');
  const wheelMomentStory = document.getElementById('wheel-moment-story');

  if (wheelSvg && wheelRoot && wedgePathEl) {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const wheelFrames = [
      {
        thumb: 'assets/wheel/wheel-01.jpg',
        full: 'assets/portraits/noir-leica-1.jpg',
        occasion: 'جلسة تصوير زمن الفن الجميل',
        story: 'لقطة خاصة بالكاميرا الكلاسيكية من جلسة التصوير المستوحاة من روح وأناقة القاهرة في الستينيات.',
      },
      {
        thumb: 'assets/wheel/wheel-02.jpg',
        full: 'assets/portraits/olive-chic.jpg',
        occasion: 'أمسية ولقاء اجتماعي بالقاهرة',
        story: 'من إحدى الأمسيات واللقاءات الاجتماعية بالقاهرة بإطلالة كلاسيكية هادئة.',
      },
      {
        thumb: 'assets/wheel/wheel-03.jpg',
        full: 'assets/book/fair-author-booth.jpg',
        occasion: 'معرض القاهرة الدولي للكتاب',
        story: 'من حفل توقيع كتاب يوميات طبيبة أسنان مسحولة وسط القراء في معرض القاهرة الدولي للكتاب.',
      },
      {
        thumb: 'assets/wheel/wheel-04.jpg',
        full: 'assets/portraits/floral-pastel.jpg',
        occasion: 'إطلالة نهارية خاصة',
        story: 'لقطة نهارية عفوية تعكس حضورها الهادئ بعيداً عن ضغط العمل اليومي في العيادة.',
      },
      {
        thumb: 'assets/wheel/wheel-05.jpg',
        full: 'assets/portraits/podcast-studio.jpg',
        occasion: 'لقاء بودكاست حواري',
        story: 'من استوديو تسجيل حلقة بودكاست للحديث عن كواليس طب الأسنان وتجربتها في الكتابة.',
      },
      {
        thumb: 'assets/wheel/wheel-06.jpg',
        full: 'assets/portraits/navy-red-carpet.jpg',
        occasion: 'احتفالية ثقافية وأدبية',
        story: 'من حضور إحدى الاحتفاليات الأدبية وحفلات التوقيع الثقافية بالقاهرة.',
      },
      {
        thumb: 'assets/wheel/wheel-07.jpg',
        full: 'assets/portraits/nile-evening-white.jpg',
        occasion: 'أمسية على ضفاف النيل',
        story: 'من جولة مسائية بإطلالة على نيل القاهرة وبرج القاهرة في قلب العاصمة.',
      },
      {
        thumb: 'assets/wheel/wheel-08.jpg',
        full: 'assets/portraits/syndicate-award.jpg',
        occasion: 'تكريم نقابة أطباء الأسنان',
        story: 'تكريم نقابة أطباء أسنان القاهرة بدرع التميز تقديراً لعطائها المهني وإسهاماتها في المجال الطبي.',
      },
      {
        thumb: 'assets/wheel/wheel-09.jpg',
        full: 'assets/portraits/magenta-fountain-gown.jpg',
        occasion: 'مناسبة احتفالية بالقاهرة',
        story: 'من حضور إحدى المناسبات الاحتفالية الخاصة وسط الأجواء المعمارية الكلاسيكية.',
      },
      {
        thumb: 'assets/wheel/wheel-10.jpg',
        full: 'assets/portraits/bardia-film-festival.jpg',
        occasion: 'مهرجان بردية السينمائي',
        story: 'من حضور فعاليات مهرجان بردية السينمائي بدار الأوبرا المصرية — دورة الكاتب وحيد حامد.',
      },
    ];

    const sliceCount = wheelFrames.length; // 10 slices (36deg each)
    const sliceStep = 360 / sliceCount;
    const CX = 28;
    const CY = 450;
    const R_IN = 278;
    const R_OUT = 656;
    const R_MID = (R_IN + R_OUT) / 2; // 467
    const HALF_GAP = 8.5; // 17px constant parallel cream channel between wedges!

    // Compute parallel-gap annular sector path pointing right (0deg) with rounded visual appeal
    const buildAnnularWedgePath = (rIn, rOut, stepDeg, halfGap) => {
      const halfRad = ((stepDeg / 2) * Math.PI) / 180;
      const aIn = halfRad - Math.asin(halfGap / rIn);
      const aOut = halfRad - Math.asin(halfGap / rOut);

      const x1 = (rIn * Math.cos(-aIn)).toFixed(2);
      const y1 = (rIn * Math.sin(-aIn)).toFixed(2);
      const x2 = (rOut * Math.cos(-aOut)).toFixed(2);
      const y2 = (rOut * Math.sin(-aOut)).toFixed(2);
      const x3 = (rOut * Math.cos(aOut)).toFixed(2);
      const y3 = (rOut * Math.sin(aOut)).toFixed(2);
      const x4 = (rIn * Math.cos(aIn)).toFixed(2);
      const y4 = (rIn * Math.sin(aIn)).toFixed(2);

      return [
        `M ${x1} ${y1}`,
        `L ${x2} ${y2}`,
        `A ${rOut} ${rOut} 0 0 1 ${x3} ${y3}`,
        `L ${x4} ${y4}`,
        `A ${rIn} ${rIn} 0 0 0 ${x1} ${y1}`,
        'Z',
      ].join(' ');
    };

    const wedgeD = buildAnnularWedgePath(R_IN, R_OUT, sliceStep, HALF_GAP);
    wedgePathEl.setAttribute('d', wedgeD);

    let hoverPaused = false;
    let manualPaused = false;
    let activeTouchSliceIdx = -1;

    const showWheelMoment = (frame) => {
      if (!wheelMomentReveal || !wheelMomentKicker || !wheelMomentStory) return;
      wheelMomentKicker.textContent = frame.occasion;
      wheelMomentStory.textContent = frame.story;
      wheelMomentReveal.classList.add('is-active');
    };

    const hideWheelMoment = () => {
      if (!wheelMomentReveal) return;
      wheelMomentReveal.classList.remove('is-active');
    };

    const clearAllWheelSlices = () => {
      sliceRecords.forEach((rec) => rec.outerG.classList.remove('is-hovered'));
    };

    const sliceRecords = wheelFrames.map((frame, idx) => {
      const outerG = document.createElementNS(SVG_NS, 'g');
      outerG.setAttribute('class', 'wheel-slice');
      outerG.setAttribute('tabindex', '0');
      outerG.setAttribute('role', 'button');
      outerG.setAttribute('aria-label', `${frame.occasion} — ${frame.story}`);
      outerG.setAttribute('data-cursor', 'STORY ✦');

      const pushG = document.createElementNS(SVG_NS, 'g');
      pushG.setAttribute('class', 'wheel-slice-push');

      const clippedG = document.createElementNS(SVG_NS, 'g');
      clippedG.setAttribute('clip-path', 'url(#annular-wedge-clip)');

      const counterRotG = document.createElementNS(SVG_NS, 'g');

      // 564x564 square centered at R_MID (282px > max corner distance 273px -> 100% coverage at all 360deg!)
      const img = document.createElementNS(SVG_NS, 'image');
      img.setAttribute('href', frame.thumb);
      img.setAttribute('x', '-282');
      img.setAttribute('y', '-282');
      img.setAttribute('width', '564');
      img.setAttribute('height', '564');
      img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      img.setAttribute('class', 'wheel-slice-img');

      const borderPath = document.createElementNS(SVG_NS, 'path');
      borderPath.setAttribute('d', wedgeD);
      borderPath.setAttribute('class', 'wheel-slice-border');

      counterRotG.appendChild(img);
      clippedG.appendChild(counterRotG);
      pushG.appendChild(clippedG);
      pushG.appendChild(borderPath);
      outerG.appendChild(pushG);
      wheelRoot.appendChild(outerG);

      let lastPointerType = 'mouse';

      outerG.addEventListener('pointerdown', (e) => {
        lastPointerType = e.pointerType || 'mouse';
      });

      // Desktop mouse hover immediately freezes the wheel, brings the portrait into color, and reveals its occasion!
      outerG.addEventListener('pointerenter', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        activeTouchSliceIdx = -1;
        clearAllWheelSlices();
        hoverPaused = true;
        outerG.classList.add('is-hovered');
        showWheelMoment(frame);
      });

      outerG.addEventListener('pointerleave', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        if (activeTouchSliceIdx === idx) return;
        hoverPaused = false;
        outerG.classList.remove('is-hovered');
        if (activeTouchSliceIdx === -1) {
          hideWheelMoment();
        }
      });

      outerG.addEventListener('focus', () => {
        if (lastPointerType !== 'mouse') return;
        hoverPaused = true;
        clearAllWheelSlices();
        outerG.classList.add('is-hovered');
        showWheelMoment(frame);
      });

      outerG.addEventListener('blur', () => {
        if (activeTouchSliceIdx !== -1) return;
        hoverPaused = false;
        outerG.classList.remove('is-hovered');
        hideWheelMoment();
      });

      // Mobile tap (or click) toggles/selects that portrait slice to pause & reveal its occasion story right on the page!
      outerG.addEventListener('click', (e) => {
        e.stopPropagation();
        if (lastPointerType !== 'mouse') {
          if (activeTouchSliceIdx === idx) {
            activeTouchSliceIdx = -1;
            hoverPaused = false;
            outerG.classList.remove('is-hovered');
            hideWheelMoment();
          } else {
            activeTouchSliceIdx = idx;
            hoverPaused = true;
            clearAllWheelSlices();
            outerG.classList.add('is-hovered');
            showWheelMoment(frame);
          }
        } else {
          // On desktop mouse click, also lock/reveal the occasion cleanly (without popping an intrusive modal)
          activeTouchSliceIdx = activeTouchSliceIdx === idx ? -1 : idx;
          hoverPaused = true;
          clearAllWheelSlices();
          outerG.classList.add('is-hovered');
          showWheelMoment(frame);
        }
      });

      outerG.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          hoverPaused = true;
          clearAllWheelSlices();
          outerG.classList.add('is-hovered');
          showWheelMoment(frame);
        }
      });

      return { outerG, counterRotG, baseAngle: idx * sliceStep };
    });

    // Tapping outside any slice in #moments-wheel clears locked touch selection and resumes wheel rotation
    const wheelSectionEl = document.getElementById('moments-wheel');
    if (wheelSectionEl) {
      wheelSectionEl.addEventListener('click', () => {
        if (activeTouchSliceIdx !== -1) {
          activeTouchSliceIdx = -1;
          hoverPaused = false;
          clearAllWheelSlices();
          hideWheelMoment();
        }
      });
    }

    let wheelAngle = -18;
    let currentAngularVel = prefersReducedMotion.matches ? 0 : 11.5; // deg per second
    let lastTs = null;
    let wheelInView = true;

    const renderWheelAngle = (deg) => {
      sliceRecords.forEach((rec) => {
        const totalDeg = deg + rec.baseAngle;
        rec.outerG.setAttribute(
          'transform',
          `translate(${CX}, ${CY}) rotate(${totalDeg.toFixed(2)})`
        );
        // Counter-rotate portrait around wedge midpoint so Dr. Nancy ALWAYS stays upright!
        rec.counterRotG.setAttribute(
          'transform',
          `translate(${R_MID}, 0) rotate(${(-totalDeg).toFixed(2)})`
        );
      });
    };

    const syncWheelResponsiveViewBox = () => {
      if (window.innerWidth <= 1020) {
        wheelSvg.setAttribute('viewBox', '0 -100 760 1100');
        wheelSvg.setAttribute('preserveAspectRatio', 'xMinYMid meet');
      } else {
        wheelSvg.setAttribute('viewBox', '0 0 1280 900');
        wheelSvg.setAttribute('preserveAspectRatio', 'xMinYMid slice');
      }
    };

    syncWheelResponsiveViewBox();
    window.addEventListener('resize', syncWheelResponsiveViewBox, { passive: true });
    renderWheelAngle(wheelAngle);

    // Only tick rAF when section is near/in viewport for battery efficiency
    const wheelVisObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          wheelInView = entry.isIntersecting;
          if (wheelInView) lastTs = null;
        });
      },
      { threshold: 0.02 }
    );
    wheelVisObserver.observe(wheelSvg);

    const tickWheel = (ts) => {
      if (wheelInView) {
        if (lastTs === null) lastTs = ts;
        const dt = Math.min(0.06, (ts - lastTs) / 1000);
        lastTs = ts;

        const targetVel =
          prefersReducedMotion.matches || hoverPaused || manualPaused ? 0 : 11.5;
        // Smooth critically-damped stop on hover (~90ms stop!)
        currentAngularVel += (targetVel - currentAngularVel) * Math.min(1, dt * 16);

        if (Math.abs(currentAngularVel) > 0.01) {
          wheelAngle = (wheelAngle + currentAngularVel * dt) % 360;
          renderWheelAngle(wheelAngle);
        }
      }
      requestAnimationFrame(tickWheel);
    };

    requestAnimationFrame(tickWheel);
  }

  /* ------------------------------------------------------------------------
     7. NATIVE <dialog> PHOTO LIGHTBOX (BOOK FAIR & LOOKBOARD)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('photo-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox && lightboxImg) {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-lightbox]');
      if (!trigger) return;
      const src = trigger.getAttribute('data-lightbox');
      const cap = trigger.getAttribute('data-caption') || '';
      lightboxImg.src = src;
      lightboxImg.alt = cap;
      if (lightboxCaption) lightboxCaption.textContent = cap;
      lightbox.showModal();
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => lightbox.close());
    }

    // Light dismiss when clicking backdrop
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  /* ------------------------------------------------------------------------
     8. ACCESSIBLE CLINIC BOOKING FORM (:user-invalid + ARIA SYNC) & LIVE CARD
     ------------------------------------------------------------------------ */
  const form = document.getElementById('concierge-form');
  const passCard = document.getElementById('vip-pass-card');
  const previewName = document.getElementById('pass-preview-name');
  const previewIntent = document.getElementById('pass-preview-intent');
  const previewSchedule = document.getElementById('pass-preview-schedule');
  const passCode = document.getElementById('pass-code');
  const statusBanner = document.getElementById('form-status-banner');
  const submitBtn = document.getElementById('submit-concierge-btn');

  // Live Clinic Appointment Card Preview Bindings
  const nameInput = document.getElementById('guest-name');
  const phoneInput = document.getElementById('guest-phone');
  const dateInput = document.getElementById('visit-date');
  const slotSelect = document.getElementById('visit-slot');
  const intentRadios = Array.from(document.querySelectorAll('input[name="inquiry_type"]'));

  if (dateInput) {
    const todayStr = new Date().toISOString().split('T')[0];
    dateInput.min = todayStr;
  }

  const updateSchedulePreview = () => {
    if (!previewSchedule) return;
    const d = dateInput?.value || '';
    const s = slotSelect?.value || 'Evening (5 PM – 8 PM)';
    previewSchedule.textContent = d ? `${d} · ${s.split(' ')[0]}` : s;
  };

  if (nameInput && previewName) {
    nameInput.addEventListener('input', () => {
      previewName.textContent = nameInput.value.trim() || 'Patient Name';
    });
  }

  if (dateInput) dateInput.addEventListener('change', updateSchedulePreview);
  if (slotSelect) slotSelect.addEventListener('change', updateSchedulePreview);

  intentRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked && previewIntent) {
        previewIntent.textContent = radio.value;
      }
    });
  });

  // Consistent ARIA experience synced with :user-invalid (Modern Web Guidance)
  if (form) {
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);
    let announceTimer;
    let announcedField;

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) =>
        n.replaceWith(`${n.getAttribute('aria-label')}: `)
      );
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(error);
      }, 500);
    };

    const flagged = new WeakSet();
    const announced = new WeakSet();
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');

    const syncAria = (el, announce = false, forceDirty = false) => {
      if (!el.matches?.('input, select, textarea')) return;
      if (el.name === 'company_fax') return;

      if (!supportsUserInvalid && forceDirty) {
        el.classList.toggle('user-invalid-fallback', !el.validity.valid);
        el.classList.toggle('user-valid-fallback', el.validity.valid);
      }

      const invalid = supportsUserInvalid
        ? el.matches(':user-invalid')
        : el.classList.contains('user-invalid-fallback');

      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    form.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

    form.addEventListener('blur', (e) => syncAria(e.target, true, true), true);
    form.addEventListener('input', (e) => {
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target, false, true);
    });
    form.addEventListener('change', (e) => syncAria(e.target, true, true));

    form.addEventListener('invalid', (e) => {
      announced.add(e.target);
      syncAria(e.target, false, true);
    }, true);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const honeypot = document.getElementById('company-fax');
      if (honeypot && honeypot.value) return;

      if (!form.checkValidity()) {
        const firstInvalid = form.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Valid Clinic Appointment Submission -> Stamp Appointment Card & Offer WhatsApp Confirmation!
      const serial = `DN-${Math.floor(1000 + Math.random() * 9000)}`;
      if (passCode) passCode.textContent = `CONFIRMED // #${serial}`;
      if (passCard) passCard.classList.add('is-stamped');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Appointment Requested ✓';
      }

      const selectedService =
        form.querySelector('input[name="inquiry_type"]:checked')?.value || 'Clinic Visit';
      const patient = nameInput?.value.trim() || 'Patient';
      const phone = phoneInput?.value.trim() || '';
      const visitDate = dateInput?.value || '';
      const visitSlot = slotSelect?.value || '';
      const notes = document.getElementById('guest-notes')?.value.trim() || '';

      const waLines = [
        `مرحباً عيادة د. نانسي محمود للأسنان ✦`,
        `رقم الحجز: #${serial}`,
        `اسم المريض: ${patient}`,
        `الموبايل: ${phone}`,
        `الخدمة المطلوبة: ${selectedService}`,
        `الموعد المفضل: ${visitDate} — ${visitSlot}`,
      ];
      if (notes) waLines.push(`ملاحظات: ${notes}`);
      const waMessage = encodeURIComponent(waLines.join('\n'));

      if (statusBanner) {
        statusBanner.hidden = false;
        statusBanner.textContent = '';
        const msg = document.createElement('span');
        msg.textContent = `Thank you, ${patient}! Your clinic booking request (#${serial}) is ready. `;
        const waLink = document.createElement('a');
        waLink.href = `https://wa.me/${CLINIC_WHATSAPP_NUMBER}?text=${waMessage}`;
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        waLink.style.textDecoration = 'underline';
        waLink.style.color = 'var(--brass)';
        waLink.style.fontWeight = '700';
        waLink.textContent = 'Confirm appointment directly via Clinic WhatsApp →';
        statusBanner.append(msg, waLink);
      }
    });
  }
})();
