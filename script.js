/* Motion and interactions for the portfolio.
   If an animation feels too strong, reduce the values in this file or enable
   "Reduce motion" in your operating system's accessibility settings. */
(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  // 1) Three.js star field. It gracefully skips if WebGL is unavailable.
  function createStarfield() {
    const mount = $("#space-canvas");
    if (!mount || !window.THREE || reducedMotion) return;
    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 1000);
      camera.position.z = 5;
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setSize(innerWidth, innerHeight);
      mount.appendChild(renderer.domElement);

      const count = innerWidth < 700 ? 550 : 1100;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - .5) * 26;
        positions[i * 3 + 1] = (Math.random() - .5) * 17;
        positions[i * 3 + 2] = (Math.random() - .5) * 28;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const material = new THREE.PointsMaterial({ color: 0x9bdde5, size: .025, transparent: true, opacity: .8 });
      const stars = new THREE.Points(geometry, material);
      scene.add(stars);

      let frame;
      const animate = () => {
        frame = requestAnimationFrame(animate);
        stars.rotation.y += .00022;
        stars.rotation.x += .00008;
        renderer.render(scene, camera);
      };
      animate();
      window.addEventListener("resize", () => {
        camera.aspect = innerWidth / innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(innerWidth, innerHeight);
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) cancelAnimationFrame(frame);
        else animate();
      });
    } catch (error) {
      console.warn("Starfield unavailable; continuing without 3D background.", error);
    }
  }

  // 2) Smooth scrolling and GSAP scene choreography.
  function setupMotion() {
    const hasGsap = window.gsap && window.ScrollTrigger;
    if (reducedMotion) return;
    let lenis;
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .85 });
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
      if (hasGsap) lenis.on("scroll", ScrollTrigger.update);
    }
    if (!hasGsap) return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.from(".opening-content > *", {
      y: 28, opacity: 0, duration: 1.25, stagger: .13, ease: "power3.out", delay: .25
    });
    gsap.to(".letterbox-top", { yPercent: -35, ease: "none", scrollTrigger: { trigger: "#opening", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".letterbox-bottom", { yPercent: 35, ease: "none", scrollTrigger: { trigger: "#opening", start: "top top", end: "bottom top", scrub: true } });

    gsap.from(".subtitle-stack p", {
      opacity: 0, x: -25, stagger: .22, duration: .8, ease: "power3.out",
      scrollTrigger: { trigger: ".subtitle-stack", start: "top 78%" }
    });
    gsap.from(".about blockquote", {
      opacity: 0, y: 35, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: ".about blockquote", start: "top 80%" }
    });

    const track = $(".skills-track");
    if (track && innerWidth > 800) {
      const distance = () => Math.max(0, track.scrollWidth - innerWidth * .78);
      gsap.to(track, {
        x: () => -distance(), ease: "none",
        scrollTrigger: { trigger: "#toolkit", start: "top top", end: () => `+=${distance() + 500}`, scrub: 1, pin: true, invalidateOnRefresh: true }
      });
    } else if (track) {
      gsap.from(".skill-card", { opacity: 0, y: 30, stagger: .1, duration: .7, ease: "power3.out", scrollTrigger: { trigger: track, start: "top 85%" } });
    }

    gsap.to(".timeline-fill", {
      height: "100%", ease: "none",
      scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 70%", scrub: true }
    });
    gsap.from(".chapter", {
      opacity: 0, x: 30, stagger: .14, duration: .7, ease: "power3.out",
      scrollTrigger: { trigger: ".timeline", start: "top 75%" }
    });
    gsap.from(".mission-card", {
      opacity: 0, y: 40, rotateX: 5, stagger: .16, duration: .9, ease: "power3.out",
      scrollTrigger: { trigger: ".mission-grid", start: "top 78%" }
    });
    gsap.from(".briefing-roles > div", {
      opacity: 0, y: 18, stagger: .12, duration: .7, ease: "power3.out",
      scrollTrigger: { trigger: ".briefing-roles", start: "top 82%" }
    });
    gsap.from(".contact-content > *", {
      opacity: 0, y: 25, stagger: .12, duration: .8, ease: "power3.out",
      scrollTrigger: { trigger: ".contact-content", start: "top 80%" }
    });
    window.addEventListener("load", () => ScrollTrigger.refresh());
  }

  // 3) Current scene navigation and progress strip.
  function setupScrollUI() {
    const progress = $("#progress-bar");
    const header = $(".site-header");
    const navLinks = $$(".scene-nav a");
    const sections = navLinks.map(link => $(link.getAttribute("href"))).filter(Boolean);
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (progress) progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
      header?.classList.toggle("scrolled", scrollY > 30);
    };
    addEventListener("scroll", update, { passive: true });
    update();
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            navLinks.forEach(link => link.classList.toggle("active", link.dataset.scene === entry.target.id));
          }
        });
      }, { rootMargin: "-35% 0px -55% 0px" });
      sections.forEach(section => observer.observe(section));
    }
  }

  // 4) Small custom cursor on desktop.
  function setupCursor() {
    const cursor = $(".custom-cursor");
    if (!cursor || !matchMedia("(pointer:fine)").matches || reducedMotion) return;
    let x = innerWidth / 2, y = innerHeight / 2;
    addEventListener("mousemove", event => {
      x = event.clientX; y = event.clientY;
      cursor.style.opacity = "1";
      cursor.style.left = `${x}px`; cursor.style.top = `${y}px`;
    });
    addEventListener("mouseout", event => { if (!event.relatedTarget) cursor.style.opacity = "0"; });
    $$(".mission-card, .mission-card a").forEach(card => {
      card.addEventListener("mouseenter", () => { cursor.classList.add("view"); cursor.querySelector("span").textContent = "VIEW"; });
      card.addEventListener("mouseleave", () => { cursor.classList.remove("view"); cursor.querySelector("span").textContent = ""; });
    });
  }

  // 5) Simulated terminal: deliberately limited to safe, predefined commands.
  function setupTerminal() {
    const form = $("#terminal-form");
    const input = $("#terminal-input");
    const output = $("#terminal-output");
    if (!form || !input || !output) return;
    const responses = {
      help: ["AVAILABLE COMMANDS", "about   — a short introduction", "skills  — current learning areas", "projects — practice work and repository", "contact — ways to connect", "clear   — clear this terminal"],
      about: ["DIVYANSH", "Student & aspiring software developer.", "Learning through fundamentals, practice and collaboration."],
      skills: ["CURRENT TOOLKIT", "Python — Learning", "Linux / Unix CLI — Practicing", "Git & GitHub — Practicing", "HTML5 & CSS3 — Learning", "CS Mathematics — Revising", "Codeforces Practice — Practicing"],
      projects: ["MISSION LOG", "my-intro Developer Portfolio — Active", "Python Beginner Practice — In Progress", "CLI & Git Workflow Lab — In Progress", "Use the Missions section to see details."],
      contact: ["CONTACT", "Email: tera01byte@gmail.com", "GitHub: github.com/tera01byte-tech", "Open to feedback and mentorship."]
    };
    const addLine = (text, className = "") => {
      const p = document.createElement("p");
      p.textContent = text;
      if (className) p.className = className;
      output.appendChild(p);
    };
    form.addEventListener("submit", event => {
      event.preventDefault();
      const command = input.value.trim().toLowerCase();
      if (!command) return;
      addLine(`> ${command}`);
      input.value = "";
      if (command === "clear") { output.innerHTML = ""; return; }
      if (responses[command]) responses[command].forEach((line, index) => addLine(line, index === 0 ? "terminal-muted" : ""));
      else addLine(`Command not found: ${command}. Type help to see available commands.`, "terminal-error");
      output.scrollTop = output.scrollHeight;
    });
  }

  // 6) Copy email address with a fallback message for older browsers.
  function setupCopyEmail() {
    const button = $("#copy-email");
    const status = $("#copy-status");
    if (!button || !status) return;
    button.addEventListener("click", async () => {
      const email = button.dataset.copy;
      try {
        await navigator.clipboard.writeText(email);
        status.textContent = "EMAIL COPIED TO CLIPBOARD.";
      } catch {
        status.textContent = `EMAIL: ${email}`;
      }
    });
  }


  // 7) Subtle pointer parallax gives the background a modern sense of depth.
  function setupAtmosphere() {
    const backdrop = $(".cinematic-backdrop");
    if (!backdrop || reducedMotion || !matchMedia("(pointer:fine)").matches) return;
    let queued = false;
    addEventListener("pointermove", event => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        const x = (event.clientX / innerWidth - .5) * 2;
        const y = (event.clientY / innerHeight - .5) * 2;
        backdrop.style.setProperty("--pointer-x", x.toFixed(3));
        backdrop.style.setProperty("--pointer-y", y.toFixed(3));
        queued = false;
      });
    }, { passive: true });
  }

  // Boot after deferred libraries have loaded.
  createStarfield();
  setupMotion();
  setupScrollUI();
  setupCursor();
  setupTerminal();
  setupCopyEmail();
  setupAtmosphere();
})(); 
