/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { onAuthStateChanged } from 'firebase/auth';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import FooterBlock from './components/blocks/footer-4';
import MoodBoardCarousel from './components/blocks/mood-board-carousel';
import PrayerAdhkarView from './components/prayer/PrayerAdhkarView';
import NetflixAuthView, { type AuthMode } from './components/auth/NetflixAuthView';
import DonateView from './components/donate/DonateView';
import { auth } from './lib/firebase';

declare global {
  interface Window {
    __lenis?: Lenis;
    __icSetView?: (view: string, param?: string, options?: Record<string, unknown>) => void;
  }
}

function splitIntoRevealWords(el: HTMLElement): { words: HTMLElement[]; restore: () => void } {
  const originalText = el.textContent ?? '';
  const tokens = originalText.trim().split(/\s+/).filter(Boolean);
  el.setAttribute('aria-label', originalText.trim());
  el.textContent = '';

  const words: HTMLElement[] = [];

  tokens.forEach((word, index) => {
    const mask = document.createElement('span');
    mask.className = 'tr-mask';
    mask.setAttribute('aria-hidden', 'true');

    const inner = document.createElement('span');
    inner.className = 'tr-word';
    inner.textContent = word;

    mask.appendChild(inner);
    el.appendChild(mask);
    words.push(inner);

    if (index < tokens.length - 1) {
      el.appendChild(document.createTextNode(' '));
    }
  });

  return {
    words,
    restore: () => {
      el.removeAttribute('aria-label');
      el.textContent = originalText;
    },
  };
}

export default function App() {
  const [gatewayMount, setGatewayMount] = useState<HTMLElement | null>(null);
  const [prayerMount, setPrayerMount] = useState<HTMLElement | null>(null);
  const [authMount, setAuthMount] = useState<HTMLElement | null>(null);
  const [donateMount, setDonateMount] = useState<HTMLElement | null>(null);
  const [authReturnView, setAuthReturnView] = useState<'home' | 'donate'>('home');
  const [authMode, setAuthMode] = useState<AuthMode>(() =>
    typeof window !== 'undefined' && window.location.hash === '#signup' ? 'signup' : 'signin'
  );

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      const signinBtn = document.getElementById('signin-btn');
      const sheetSigninBtns = document.querySelectorAll<HTMLAnchorElement>(
        '.sheet-footer-btn[href="#signin"]'
      );
      if (user) {
        const firstName =
          user.displayName?.trim().split(/\s+/)[0] ||
          user.email?.split('@')[0] ||
          'Account';
        if (signinBtn) {
          signinBtn.textContent = firstName;
          signinBtn.setAttribute('title', `Signed in as ${user.email || firstName}`);
        }
        sheetSigninBtns.forEach((btn) => {
          btn.textContent = firstName;
        });
      } else {
        if (signinBtn) {
          signinBtn.textContent = 'Sign in';
          signinBtn.removeAttribute('title');
        }
        sheetSigninBtns.forEach((btn) => {
          btn.textContent = 'Sign in';
        });
      }
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    setGatewayMount(document.getElementById('home-explore-gateway'));
    setPrayerMount(document.getElementById('prayer-view'));
    setAuthMount(document.getElementById('auth-view'));
    setDonateMount(document.getElementById('donate-view'));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleAuthViewSync = (event: Event) => {
      const custom = event as CustomEvent<{ view?: string; authMode?: AuthMode }>;
      if (custom.detail?.view === 'auth' && custom.detail?.authMode) {
        setAuthMode(custom.detail.authMode);
      } else if (custom.detail?.view && custom.detail.view !== 'auth') {
        setAuthReturnView(custom.detail.view === 'donate' ? 'donate' : 'home');
      }
    };
    window.addEventListener('ic:viewchange', handleAuthViewSync);

    if (prefersReducedMotion) {
      return () => {
        window.removeEventListener('ic:viewchange', handleAuthViewSync);
      };
    }

    gsap.registerPlugin(ScrollTrigger);

    const animatedTargets: Element[] = [];
    const restoreFns: Array<() => void> = [];

    // Word-by-word masked Text Reveal for .browse-intro (title & subtitle)
    const browseIntro = document.querySelector<HTMLElement>('.browse-intro');
    const browseTitle = browseIntro?.querySelector<HTMLElement>('.browse-title');
    const browseSubtitle = browseIntro?.querySelector<HTMLElement>('.browse-subtitle');

    if (browseIntro && browseTitle && browseSubtitle) {
      const titleSplit = splitIntoRevealWords(browseTitle);
      const subtitleSplit = splitIntoRevealWords(browseSubtitle);
      restoreFns.push(titleSplit.restore, subtitleSplit.restore);

      const allWords = [...titleSplit.words, ...subtitleSplit.words];
      allWords.forEach((el) => animatedTargets.push(el));

      gsap.set(allWords, {
        yPercent: 115,
        opacity: 0,
        filter: 'blur(6px)',
      });

      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: browseIntro,
          start: 'top 84%',
          once: true,
        },
      });

      revealTl
        .to(titleSplit.words, {
          yPercent: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.72,
          ease: 'power3.out',
          stagger: 0.065,
        })
        .to(
          subtitleSplit.words,
          {
            yPercent: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.6,
            ease: 'power3.out',
            stagger: 0.025,
          },
          '-=0.42'
        );
    }

    const lenis = new Lenis();
    window.__lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    const showModalBackdrop = document.getElementById('show-modal-backdrop');
    const playerOverlay = document.getElementById('player-overlay');
    const mobileNavSheet = document.getElementById('sheet');

    const syncScrollLock = () => {
      const isLocked =
        document.body.classList.contains('is-live-fullscreen') ||
        Boolean(showModalBackdrop?.classList.contains('open')) ||
        Boolean(playerOverlay?.classList.contains('open')) ||
        Boolean(mobileNavSheet?.classList.contains('open'));
      if (isLocked) lenis.stop();
      else lenis.start();
    };

    const observer = new MutationObserver(syncScrollLock);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    if (showModalBackdrop) {
      observer.observe(showModalBackdrop, { attributes: true, attributeFilter: ['class'] });
    }
    if (playerOverlay) {
      observer.observe(playerOverlay, { attributes: true, attributeFilter: ['class'] });
    }
    if (mobileNavSheet) {
      observer.observe(mobileNavSheet, { attributes: true, attributeFilter: ['class'] });
    }

    const handleViewChange = () => {
      requestAnimationFrame(() => {
        lenis.resize();
        ScrollTrigger.refresh();
      });
    };

    window.addEventListener('ic:viewchange', handleViewChange);

    return () => {
      window.removeEventListener('ic:viewchange', handleAuthViewSync);
      window.removeEventListener('ic:viewchange', handleViewChange);
      observer.disconnect();
      ScrollTrigger.getAll().forEach((st) => st.kill());
      if (animatedTargets.length) {
        gsap.killTweensOf(animatedTargets);
      }
      restoreFns.forEach((fn) => fn());
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
    };
  }, []);

  const handleAuthModeChange = (nextMode: AuthMode) => {
    setAuthMode(nextMode);
    if (typeof window.__icSetView === 'function') {
      window.__icSetView('auth', nextMode, { skipScroll: true, noSkeleton: true });
    }
  };

  const handleAuthExit = (targetView?: 'home' | 'mylist') => {
    const resolvedTarget = targetView ?? authReturnView ?? 'home';
    if (resolvedTarget !== 'donate') {
      setAuthReturnView('home');
    }
    if (typeof window.__icSetView === 'function') {
      window.__icSetView(resolvedTarget);
    } else {
      window.location.hash =
        resolvedTarget === 'mylist' ? '#my-list' : resolvedTarget === 'donate' ? '#donate' : '#home';
    }
  };

  const handleDonateRequireAuth = (mode: AuthMode) => {
    setAuthReturnView('donate');
    setAuthMode(mode);
    if (typeof window.__icSetView === 'function') {
      window.__icSetView('auth', mode);
    } else {
      window.location.hash = mode === 'signup' ? '#signup' : '#signin';
    }
  };

  return (
    <>
      {gatewayMount ? createPortal(<MoodBoardCarousel />, gatewayMount) : null}
      {prayerMount ? createPortal(<PrayerAdhkarView />, prayerMount) : null}
      {authMount
        ? createPortal(
            <NetflixAuthView
              mode={authMode}
              onModeChange={handleAuthModeChange}
              onExit={handleAuthExit}
            />,
            authMount
          )
        : null}
      {donateMount ? createPortal(<DonateView onRequireAuth={handleDonateRequireAuth} />, donateMount) : null}
      <FooterBlock />
    </>
  );
}
