
      (function () {
        var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        /* Scroll reveal */
        var revealEls = document.querySelectorAll(".reveal");
        if ("IntersectionObserver" in window && !reduceMotion) {
          var revealObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add("in");
                revealObs.unobserve(entry.target);
              }
            });
          }, { threshold: 0.12 });
          revealEls.forEach(function (el) { revealObs.observe(el); });
        } else {
          revealEls.forEach(function (el) { el.classList.add("in"); });
        }

        /* Animated counters */
        function formatNum(value, decimals) {
          return value.toLocaleString("en-US", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
          });
        }
        function runCounter(el) {
          var target = parseFloat(el.getAttribute("data-count"));
          var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
          if (reduceMotion) { el.textContent = formatNum(target, decimals); return; }
          var start = null, duration = 1400;
          function step(ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = formatNum(target * eased, decimals);
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        }

        /* Hero dashboard: counters + growing bars when visible */
        var dash = document.getElementById("dash");
        var dashStarted = false;
        function startDash() {
          if (dashStarted) return;
          dashStarted = true;
          dash.querySelectorAll("[data-count]").forEach(runCounter);
          dash.querySelectorAll(".bar").forEach(function (bar, i) {
            setTimeout(function () { bar.style.height = bar.getAttribute("data-h"); }, reduceMotion ? 0 : 150 + i * 160);
          });
        }
        if ("IntersectionObserver" in window) {
          var dashObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) { startDash(); dashObs.disconnect(); }
            });
          }, { threshold: 0.25 });
          dashObs.observe(dash);
        } else {
          startDash();
        }

        /* Project filters */
        var filterBtns = document.querySelectorAll(".filter-btn");
        var projectCards = document.querySelectorAll(".project[data-category]");
        filterBtns.forEach(function (btn) {
          btn.addEventListener("click", function () {
            filterBtns.forEach(function (b) {
              b.classList.remove("active");
              b.setAttribute("aria-pressed", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-pressed", "true");
            var f = btn.getAttribute("data-filter");
            projectCards.forEach(function (card) {
              card.classList.toggle("filtered-out", f !== "all" && card.getAttribute("data-category") !== f);
            });
          });
        });

        /* Screenshot lightbox */
        var lightbox = document.getElementById("lightbox");
        var lbImg = document.getElementById("lightbox-img");
        var lbCap = document.getElementById("lightbox-cap");
        var lbClose = document.getElementById("lightbox-close");
        var lastFocus = null;
        function openLightbox(img) {
          lastFocus = document.activeElement;
          lbImg.src = img.currentSrc || img.src;
          lbImg.alt = img.alt;
          lbCap.textContent = img.alt;
          lightbox.hidden = false;
          document.body.style.overflow = "hidden";
          lbClose.focus();
        }
        function closeLightbox() {
          lightbox.hidden = true;
          document.body.style.overflow = "";
          if (lastFocus && lastFocus.focus) lastFocus.focus();
        }
        document.querySelectorAll(".viz-body img").forEach(function (img) {
          img.setAttribute("tabindex", "0");
          img.setAttribute("role", "button");
          img.setAttribute("aria-label", "Enlarge screenshot: " + img.alt);
          img.addEventListener("click", function () { openLightbox(img); });
          img.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(img); }
          });
        });
        lbClose.addEventListener("click", closeLightbox);
        lightbox.addEventListener("click", function (e) {
          if (e.target === lightbox || e.target.classList.contains("lightbox-inner")) closeLightbox();
        });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
        });

        /* Nav scrollspy: highlight the section currently on screen */
        var spyLinks = document.querySelectorAll('.nav-links a[href^="#"]');
        var spyMap = {};
        spyLinks.forEach(function (a) { spyMap[a.getAttribute("href").slice(1)] = a; });
        if ("IntersectionObserver" in window) {
          var spyObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                spyLinks.forEach(function (a) { a.classList.remove("active"); });
                var link = spyMap[entry.target.id];
                if (link) link.classList.add("active");
              }
            });
          }, { rootMargin: "-38% 0px -55% 0px" });
          ["about", "skills", "projects", "contact"].forEach(function (id) {
            var s = document.getElementById(id);
            if (s) spyObs.observe(s);
          });
        }

        /* Mobile menu: hamburger toggles the dropdown panel.
           Closes on link tap, on a tap outside the header, on Escape,
           and when the viewport grows past the mobile breakpoint. */
        var menuBtn = document.getElementById("menu-btn");
        var mobileMenu = document.getElementById("mobile-menu");
        var siteHeader = document.querySelector("header");
        var menuHideTimer = null;
        function setMenu(open) {
          menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
          menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
          if (open) {
            if (menuHideTimer) { clearTimeout(menuHideTimer); menuHideTimer = null; }
            mobileMenu.hidden = false;
            /* Force a reflow so the open transition runs from the closed state */
            void mobileMenu.offsetHeight;
            mobileMenu.classList.add("open");
          } else {
            mobileMenu.classList.remove("open");
            if (!mobileMenu.hidden) {
              menuHideTimer = setTimeout(function () {
                mobileMenu.hidden = true;
                menuHideTimer = null;
              }, reduceMotion ? 0 : 280);
            }
          }
        }
        function menuIsOpen() { return mobileMenu.classList.contains("open"); }
        menuBtn.addEventListener("click", function () { setMenu(!menuIsOpen()); });
        mobileMenu.querySelectorAll("a").forEach(function (a) {
          a.addEventListener("click", function () { setMenu(false); });
        });
        document.addEventListener("click", function (e) {
          if (menuIsOpen() && !siteHeader.contains(e.target)) setMenu(false);
        });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape" && menuIsOpen()) {
            setMenu(false);
            menuBtn.focus();
          }
        });
        var desktopQuery = window.matchMedia("(min-width: 621px)");
        function onBreakpointChange(e) { if (e.matches) setMenu(false); }
        if (desktopQuery.addEventListener) desktopQuery.addEventListener("change", onBreakpointChange);
        else if (desktopQuery.addListener) desktopQuery.addListener(onBreakpointChange);

        /* Back to top */
        var toTop = document.getElementById("to-top");
        function onScroll() { toTop.classList.toggle("show", window.scrollY > 600); }
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        toTop.addEventListener("click", function () {
          window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        });
      })();
    