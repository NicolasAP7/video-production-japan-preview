(() => {
  const root = document.documentElement;
  root.classList.add("js-enabled");

  const showAnimatedContent = () => {
    root.classList.remove("js-enabled");
    document
      .querySelectorAll(".reveal, .reveal-mask, .line-reveal-group, .stagger-group")
      .forEach((item) => item.classList.add("is-visible"));
  };

  window.addEventListener("error", showAnimatedContent);

  try {
    const header = document.querySelector("[data-header]");
    const menuToggle = document.querySelector("[data-menu-toggle]");
    const navigation = document.querySelector("[data-navigation]");
    const navigationLinks = [...(navigation?.querySelectorAll('a[href^="#"]') ?? [])];
    const currentYear = document.querySelector("[data-current-year]");
    const hero = document.querySelector(".hero");
    const heroImage = document.querySelector(".hero__image");
    const heroVideo = document.querySelector("[data-hero-video]");
    const heroShade = document.querySelector(".hero__shade");
    const parallaxItems = [...document.querySelectorAll("[data-parallax]")];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopHeroVideo = window.matchMedia("(min-width: 768px)");
    const projectPlayButtons = [...document.querySelectorAll(".project__play")];
    let activeProjectVideo = null;
    const revealItems = [
      ...new Set(
        document.querySelectorAll(
          [
            ".reveal",
            ".reveal-up",
            ".reveal-left",
            ".reveal-right",
            ".reveal-mask",
            ".image-reveal",
            ".service-card",
            ".process-step",
            ".project-card",
            ".capability-item",
            ".footer-reveal",
            ".line-reveal-group",
            ".stagger-group",
            ".service",
            ".process-steps",
            ".process-steps li",
            ".project",
            ".capabilities li",
            ".site-footer"
          ].join(", ")
        )
      )
    ];
    const imageItems = [...document.querySelectorAll("img")];

    const revealAll = () => {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    };

    const syncHeroVideo = () => {
      if (!heroVideo) {
        return;
      }

      if (reduceMotion.matches) {
        heroVideo.pause();
        heroVideo.removeAttribute("src");
        heroVideo.load();
        return;
      }

      const nextSource = desktopHeroVideo.matches
        ? "./assets/videos/video_reel2.mp4"
        : "./assets/videos/video_reel_mobile2.mp4";

      if (heroVideo.getAttribute("src") !== nextSource) {
        heroVideo.pause();
        heroVideo.setAttribute("src", nextSource);
        heroVideo.load();
      }

      const playback = heroVideo.play();
      playback?.catch(() => {
        // The poster and underlying Hero image remain visible if autoplay is unavailable.
      });
    };

    const resetProjectVideo = (video) => {
      const media = video.closest(".project__image");
      const playButton = media?.querySelector(".project__play");

      video.pause();
      video.controls = false;
      video.removeAttribute("src");
      video.load();
      media?.classList.remove("is-playing");
      if (playButton) {
        playButton.hidden = false;
      }
      if (activeProjectVideo === video) {
        activeProjectVideo = null;
      }
    };

    const playProjectVideo = (playButton) => {
      const project = playButton.closest(".project");
      const media = playButton.closest(".project__image");
      const video = media?.querySelector(".project__video");

      if (!project || !media || !video) {
        return;
      }

      if (activeProjectVideo && activeProjectVideo !== video) {
        activeProjectVideo.pause();
      }

      const nextSource = desktopHeroVideo.matches
        ? project.dataset.videoDesktop
        : project.dataset.videoMobile;

      if (!nextSource) {
        return;
      }

      activeProjectVideo = video;
      playButton.hidden = true;
      media.classList.add("is-playing");
      video.controls = true;
      video.setAttribute("src", nextSource);
      video.load();

      const playback = video.play();
      playback?.catch(() => resetProjectVideo(video));
    };

    const revealNearViewport = () => {
      revealItems.forEach((item) => {
        if (item.classList.contains("is-visible")) {
          return;
        }

        const rect = item.getBoundingClientRect();
        const nearViewport = rect.top < window.innerHeight * 1.15 && rect.bottom > window.innerHeight * -0.25;
        if (nearViewport) {
          item.classList.add("is-visible");
        }
      });
    };

    const closeMenu = () => {
      menuToggle?.setAttribute("aria-expanded", "false");
      menuToggle?.setAttribute("aria-label", "Open navigation");
      navigation?.classList.remove("is-open");
      header?.classList.remove("is-menu-open");
      document.body.classList.remove("menu-open");
    };

    const toggleMenu = () => {
      const willOpen = menuToggle?.getAttribute("aria-expanded") !== "true";

      menuToggle?.setAttribute("aria-expanded", String(willOpen));
      menuToggle?.setAttribute("aria-label", willOpen ? "Close navigation" : "Open navigation");
      navigation?.classList.toggle("is-open", willOpen);
      header?.classList.toggle("is-menu-open", willOpen);
      document.body.classList.toggle("menu-open", willOpen);
    };

    const navigationSections = [...document.querySelectorAll("main > section")]
      .map((section) => ({
        section,
        id: section.dataset.navSection ?? section.id
      }))
      .filter(({ id }) => navigationLinks.some((link) => link.getAttribute("href") === `#${id}`));

    const updateActiveNavigation = () => {
      const marker = window.innerHeight * 0.38;
      let activeId = "";
      let closestDistance = Number.POSITIVE_INFINITY;

      navigationSections.forEach(({ section, id }) => {
        const rect = section.getBoundingClientRect();
        const containsMarker = rect.top <= marker && rect.bottom >= marker;
        const distance = containsMarker ? 0 : Math.min(Math.abs(rect.top - marker), Math.abs(rect.bottom - marker));

        if (distance < closestDistance) {
          closestDistance = distance;
          activeId = id;
        }
      });

      if (hero?.getBoundingClientRect().bottom > marker) {
        activeId = "";
      }

      navigationLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${activeId}`;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const updateMotion = () => {
      const scrollY = window.scrollY;
      header?.classList.toggle("is-scrolled", scrollY > 24);
      updateActiveNavigation();

      if (reduceMotion.matches) {
        return;
      }

      if (hero && heroImage) {
        const progress = Math.min(Math.max(scrollY / hero.offsetHeight, 0), 1);
        heroImage.style.setProperty("--hero-scale", String(1.05 - progress * 0.05));
        heroImage.style.setProperty("--hero-y", `${progress * 2.4}rem`);
        heroVideo?.style.setProperty("--hero-scale", String(1.05 - progress * 0.05));
        heroVideo?.style.setProperty("--hero-y", `${progress * 2.4}rem`);
        if (heroShade) {
          heroShade.style.opacity = String(1 - progress * 0.12);
        }
      }

      if (window.innerWidth > 768) {
        const viewportCenter = window.innerHeight / 2;
        parallaxItems.forEach((item) => {
          const rect = item.getBoundingClientRect();
          const speed = Number.parseFloat(item.dataset.parallax ?? "0");
          const limit = Number.parseFloat(item.dataset.parallaxLimit ?? "18");
          const distance = rect.top + rect.height / 2 - viewportCenter;
          const offset = Math.max(-limit, Math.min(limit, distance * speed));
          item.style.setProperty("--parallax-y", `${offset}px`);
        });
      } else {
        parallaxItems.forEach((item) => item.style.setProperty("--parallax-y", "0px"));
      }
    };

    let motionFrame = 0;
    const requestMotionUpdate = () => {
      if (motionFrame) {
        return;
      }

      motionFrame = window.requestAnimationFrame(() => {
        updateMotion();
        revealNearViewport();
        motionFrame = 0;
      });
    };

    revealItems.forEach((item) => {
      const delay = Number.parseInt(item.dataset.delay ?? "", 10);
      if (Number.isFinite(delay)) {
        item.style.setProperty("--reveal-delay", `${delay}ms`);
      }
    });

    imageItems.forEach((image) => {
      image.addEventListener(
        "error",
        () => {
          console.error(`Image failed to load: ${image.getAttribute("src")}`);
          image.closest(".reveal-mask")?.classList.add("is-visible");
        },
        { once: true }
      );
    });

    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      revealAll();
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          try {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
              }
            });
          } catch (error) {
            revealAll();
            console.error(error);
          }
        },
        {
          threshold: 0.08,
          rootMargin: "0px 0px -6% 0px"
        }
      );

      revealItems.forEach((item) => revealObserver.observe(item));
    }

    window.setTimeout(revealNearViewport, 1500);

    syncHeroVideo();
    desktopHeroVideo.addEventListener("change", syncHeroVideo);
    reduceMotion.addEventListener("change", syncHeroVideo);

    window.addEventListener("scroll", requestMotionUpdate, { passive: true });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        closeMenu();
      }
      requestMotionUpdate();
    });

    menuToggle?.addEventListener("click", toggleMenu);
    navigationLinks.forEach((link) => link.addEventListener("click", closeMenu));
    projectPlayButtons.forEach((playButton) => {
      const video = playButton.closest(".project__image")?.querySelector(".project__video");
      playButton.addEventListener("click", () => playProjectVideo(playButton));
      video?.addEventListener("ended", () => resetProjectVideo(video));
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuToggle?.focus();
      }
    });

    if (currentYear) {
      currentYear.textContent = new Date().getFullYear();
    }

    requestMotionUpdate();
  } catch (error) {
    showAnimatedContent();
    console.error(error);
  }
})();
