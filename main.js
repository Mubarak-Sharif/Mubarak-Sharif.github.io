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
      })();
    
