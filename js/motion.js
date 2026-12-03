(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const desktop = matchMedia("(min-width: 821px)").matches;

  // Défilement fluide
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
      const target = $(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -64, duration: 1.4 });
    }));
  }

  // ---------- Accueil ----------
  const hero = $("#accueil");
  const ghost = $$(".ghost span", hero), oval = $(".oval", hero), badges = $$(".badge", hero);

  gsap.timeline({ defaults: { ease: "expo.out" } })
    .from("#accueil header > *", { y: -40, opacity: 0, duration: 1, stagger: 0.1 })
    .from(ghost[0], { xPercent: -120, opacity: 0, duration: 1.6 }, 0)
    .from(ghost[1], { xPercent: 120, opacity: 0, duration: 1.6 }, 0)
    .from(oval, { y: 220, scale: 0.6, rotation: -6, opacity: 0, duration: 1.5 }, 0.15)
    .from(badges, { scale: 0, rotation: () => gsap.utils.random(-25, 25), opacity: 0, duration: 1.1, ease: "back.out(2.2)", stagger: 0.12 }, 0.6)
    .from("#accueil footer > *", { y: 60, opacity: 0, duration: 1.1, stagger: 0.12 }, 0.7);

  // en descendant : le nom s'écarte, l'avatar recule, les bulles s'envolent
  const heroOut = { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 };
  gsap.to(ghost[0], { xPercent: -60, opacity: 0.2, scrollTrigger: heroOut });
  gsap.to(ghost[1], { xPercent: 60, opacity: 0.2, scrollTrigger: heroOut });
  gsap.to(oval, { yPercent: 35, scale: 0.75, scrollTrigger: heroOut });
  badges.forEach((b, i) => gsap.to(b, { y: -180 - i * 70, rotation: i % 2 ? 12 : -12, opacity: 0, scrollTrigger: heroOut }));

  // profondeur à la souris
  if (desktop) {
    const layers = [[oval, 22], ...badges.map((b, i) => [b, 34 + i * 8])];
    const movers = layers.map(([el, d]) => [gsap.quickTo(el, "x", { duration: 0.8, ease: "power3" }), d]);
    hero.addEventListener("pointermove", e => {
      const x = e.clientX / innerWidth - 0.5;
      movers.forEach(([to, d]) => to(-x * d));
    });
  }

  // ---------- Titres : chaque mot monte depuis un masque ----------
  $$(".part h2").forEach(h => {
    h.innerHTML = h.textContent.trim().split(/\s+/)
      .map(w => `<span class="w-mask"><span class="w-in">${w}</span></span>`).join(" ");
    gsap.from($$(".w-in", h), {
      yPercent: 115, rotation: 6, duration: 1.1, ease: "expo.out", stagger: 0.07,
      scrollTrigger: { trigger: h, start: "top 88%", once: true }
    });
  });
  $$(".part .intro").forEach(p => gsap.from(p, {
    y: 30, opacity: 0, duration: 1, ease: "power3.out",
    scrollTrigger: { trigger: p, start: "top 92%", once: true }
  }));

  // ---------- Projets : les cartes arrivent par vagues ----------
  ScrollTrigger.batch("#s-projets .p", {
    start: "top 92%", once: true,
    onEnter: cards => gsap.from(cards, {
      y: 140, rotation: i => (i % 2 ? 5 : -5), scale: 0.88, opacity: 0,
      duration: 1.1, ease: "expo.out", stagger: 0.12, overwrite: true
    })
  });
  $$("#s-projets .snap").forEach(s => gsap.fromTo(s,
    { yPercent: 18, rotation: "+=6" },
    { yPercent: -18, rotation: "-=6", ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: true } }));

  // ---------- Bandeaux défilants : vitesse liée au scroll ----------
  $$(".marquee").forEach((m, i) => {
    const track = $(".track", m);
    const loop = i % 2
      ? gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, duration: 26, ease: "none", repeat: -1 })
      : gsap.to(track, { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
    ScrollTrigger.create({
      trigger: m, start: "top bottom", end: "bottom top",
      onUpdate: self => {
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 7);
        gsap.timeline({ overwrite: true })
          .to(loop, { timeScale: boost, duration: 0.15 })
          .to(loop, { timeScale: 1, duration: 1.2, ease: "power2.out" });
      }
    });
    gsap.fromTo(m, { rotation: i % 2 ? 2 : -2 }, { rotation: i % 2 ? -2 : 2, ease: "none",
      scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // ---------- Stages : le dessin glisse, les étapes suivent ----------
  $$("#s-stages .st").forEach((st, i) => {
    const art = $(".art", st), dir = st.classList.contains("rev") ? 1 : -1;
    const tl = gsap.timeline({ scrollTrigger: { trigger: st, start: "top 82%", once: true }, defaults: { ease: "expo.out" } });
    tl.from(art, { xPercent: 40 * dir, rotation: 4 * dir, opacity: 0, duration: 1.3 })
      .from($$(".when, h3, .org", st), { y: 40, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.15)
      .from($$(".steps li", st), { x: -60 * dir, opacity: 0, duration: 0.9, stagger: 0.12 }, 0.35);
    gsap.to(art, { yPercent: -10, ease: "none", scrollTrigger: { trigger: st, start: "top bottom", end: "bottom top", scrub: true } });
  });
  $$(".mv-line").forEach(l => ScrollTrigger.create({ trigger: l, start: "top 85%", once: true, onEnter: () => l.classList.add("in") }));

  // ---------- Compétences : les icônes rebondissent ----------
  gsap.from("#s-competences .sk", {
    y: 120, scale: 0.7, rotation: i => [-8, 6, -5, 8][i % 4], opacity: 0,
    duration: 1.2, ease: "back.out(1.8)", stagger: 0.12,
    scrollTrigger: { trigger: "#s-competences .grid", start: "top 85%", once: true }
  });

  // ---------- Formation : les deux bâtiments se rejoignent ----------
  const fArt = $("#s-formation svg");
  if (fArt) gsap.from(fArt, { scale: 0.8, y: 80, opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: fArt, start: "top 85%", once: true } });
  gsap.from("#s-formation .cols > *", {
    y: 80, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.15,
    scrollTrigger: { trigger: "#s-formation .cols", start: "top 88%", once: true }
  });

  // ---------- Hors des écrans : les polaroïds tombent sur la table ----------
  $$("#s-engagements .story").forEach(story => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: story, start: "top 80%", once: true } });
    tl.from($$(".ph", story), {
      y: -260, rotation: () => gsap.utils.random(-35, 35), scale: 1.25, opacity: 0,
      duration: 1.1, ease: "bounce.out", stagger: 0.18
    }).from($$(".txt > *", story), { x: story.classList.contains("rev") ? 80 : -80, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.1);
    const art = $(".pile svg", story);
    if (art) tl.from(art, { y: 120, opacity: 0, duration: 1.2, ease: "expo.out" }, 0);
  });
  gsap.from("#s-engagements .like", {
    y: 80, scale: 0.4, opacity: 0, duration: 1, ease: "back.out(2.5)", stagger: 0.09,
    scrollTrigger: { trigger: "#s-engagements .likes", start: "top 90%", once: true }
  });

  // ---------- CV : la feuille se pose ----------
  const paper = $("#cv .cv-paper");
  if (paper) {
    gsap.from(paper, { y: 260, rotation: 14, scale: 0.85, opacity: 0, duration: 1.5, ease: "expo.out", scrollTrigger: { trigger: "#cv", start: "top 75%", once: true } });
    gsap.from("#cv .cv-txt > *", { x: -80, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: "#cv", start: "top 75%", once: true } });
  }

  // ---------- Contact ----------
  gsap.from("#s-contact .art", { scale: 0.6, rotation: -10, opacity: 0, duration: 1.3, ease: "back.out(1.6)", scrollTrigger: { trigger: "#s-contact", start: "top 80%", once: true } });
  gsap.from("#s-contact form > *, #s-contact .links a", { y: 50, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.07, scrollTrigger: { trigger: "#s-contact form", start: "top 88%", once: true } });

  // Les images chargées tard décalent la page : on recalcule les déclencheurs
  addEventListener("load", () => ScrollTrigger.refresh());
  $$("img[loading=lazy]").forEach(img => img.addEventListener("load", () => ScrollTrigger.refresh(), { once: true }));
})();
