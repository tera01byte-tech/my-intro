/**
 * Portfolio Interactions — Divyansh
 * Lightweight Vanilla JavaScript for navigation, reveals, workspace tabs,
 * skill filtering, timeline progress, spotlight hover, and clipboard copy.
 */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const initMobileNav = () => {
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;

    const setMenuState = (open) => {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('is-open');
      setMenuState(!isOpen);
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('click', (event) => {
      if (!menu.classList.contains('is-open')) return;
      if (!menu.contains(event.target) && !toggle.contains(event.target)) {
        setMenuState(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenuState(false);
        toggle.focus();
      }
    });
  };

  /* ------------------------------------------------------------------------
     2. Scroll Reveal (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const initScrollReveals = () => {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  };

  /* ------------------------------------------------------------------------
     3. Header Scroll State, Active Nav Scroll-Spy, Timeline Progress & Parallax
     ------------------------------------------------------------------------ */
  const initScrollEffects = () => {
    const header = document.getElementById('site-header');
    const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const timeline = document.getElementById('journey-timeline');
    const timelineProgress = document.getElementById('timeline-progress');
    const parallaxOrbs = prefersReducedMotion
      ? []
      : Array.from(document.querySelectorAll('[data-parallax]'));

    let ticking = false;

    const updateOnScroll = () => {
      const scrollY = window.scrollY;

      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 18);
      }

      // Active navigation link based on scroll position
      if (sections.length) {
        const triggerLine = scrollY + window.innerHeight * 0.32;
        let currentId = sections[0].id;

        sections.forEach((section) => {
          if (section.offsetTop <= triggerLine) {
            currentId = section.id;
          }
        });

        navLinks.forEach((link) => {
          const isMatch = link.getAttribute('href') === `#${currentId}`;
          link.classList.toggle('is-active', isMatch);
        });
      }

      // Learning journey timeline progress line
      if (timeline && timelineProgress) {
        const rect = timeline.getBoundingClientRect();
        const viewportAnchor = window.innerHeight * 0.65;
        const rawProgress = (viewportAnchor - rect.top) / Math.max(rect.height, 1);
        const clamped = Math.max(0, Math.min(1, rawProgress));
        timelineProgress.style.height = `${(clamped * 100).toFixed(1)}%`;
      }

      // Subtle ambient orb parallax
      if (parallaxOrbs.length) {
        parallaxOrbs.forEach((orb) => {
          const factor = parseFloat(orb.dataset.parallax || '0');
          const offset = scrollY * factor;
          orb.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
      }

      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateOnScroll();
  };

  /* ------------------------------------------------------------------------
     4. Hero Workspace Tabs (Python Profile <-> Terminal Preview)
     ------------------------------------------------------------------------ */
  const initWorkspaceTabs = () => {
    const tabs = Array.from(document.querySelectorAll('.workspace-tab'));
    const panels = Array.from(document.querySelectorAll('.workspace-panel'));
    const hint = document.querySelector('.footer-cmd-hint');
    if (!tabs.length || !panels.length) return;

    const hints = {
      python: 'python3 developer_profile.py',
      cli: 'zsh — ~/my-intro (master)'
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;

        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });

        panels.forEach((panel) => {
          const match = panel.id === `panel-${target}`;
          panel.classList.toggle('is-active', match);
          panel.hidden = !match;
        });

        if (hint && hints[target]) {
          hint.textContent = hints[target];
        }
      });
    });
  };

  /* ------------------------------------------------------------------------
     5. Skills Category Filter
     ------------------------------------------------------------------------ */
  const initSkillFilters = () => {
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const skillCards = Array.from(document.querySelectorAll('.skill-card'));
    if (!filterButtons.length || !skillCards.length) return;

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter || 'all';

        filterButtons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });

        skillCards.forEach((card) => {
          const matches = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('is-hidden', !matches);
          if (matches) {
            card.classList.add('is-visible');
          }
        });
      });
    });
  };

  /* ------------------------------------------------------------------------
     6. Subtle Cursor Spotlight on Glass Cards
     ------------------------------------------------------------------------ */
  const initCardSpotlights = () => {
    if (!hasFinePointer || prefersReducedMotion) return;

    const cards = document.querySelectorAll('.spotlight-card');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    });
  };

  /* ------------------------------------------------------------------------
     7. Copy Email Button
     ------------------------------------------------------------------------ */
  const initCopyEmail = () => {
    const copyButtons = document.querySelectorAll('.copy-btn');
    const toast = document.getElementById('copy-toast');
    if (!copyButtons.length) return;

    let clearTimer = null;

    const showFeedback = (message, button) => {
      const original = button.textContent;
      button.textContent = 'Copied';
      if (toast) toast.textContent = message;

      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        button.textContent = original;
        if (toast) toast.textContent = '';
      }, 2400);
    };

    copyButtons.forEach((button) => {
      button.addEventListener('click', async () => {
        const value = button.dataset.copy;
        if (!value) return;

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(value);
          } else {
            const temp = document.createElement('textarea');
            temp.value = value;
            temp.setAttribute('readonly', '');
            temp.style.position = 'absolute';
            temp.style.left = '-9999px';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
          }
          showFeedback(`Copied ${value} to clipboard.`, button);
        } catch {
          if (toast) {
            toast.textContent = `Email address: ${value}`;
          }
        }
      });
    });
  };

  /* ------------------------------------------------------------------------
     Initialize
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initScrollReveals();
    initScrollEffects();
    initWorkspaceTabs();
    initSkillFilters();
    initCardSpotlights();
    initCopyEmail();
  });
})();
