/* Các hiệu ứng trang trí được gom ở đây; mọi thư viện bên ngoài đều có phương án dự phòng. */
(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const timers = new Set();
  let typedInstance = null;
  let typedTimer = 0;
  let typewriterTimers = [];
  let wishIndex = 0;
  let animationFrame = 0;
  let stars = [];
  let confettiInterval = 0;
  let candleTimers = [];
  let scrollCheckFrame = 0;
  let microphoneSession = null;

  function later(callback, delay) {
    const timer = window.setTimeout(function () {
      timers.delete(timer);
      callback();
    }, delay);
    timers.add(timer);
    return timer;
  }

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function initializeStarCanvas() {
    const canvas = document.getElementById("star-canvas");
    if (!canvas || typeof canvas.getContext !== "function") return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const isSmallScreen = width < 768;
      const density = isSmallScreen ? 0.000055 : 0.000105;
      const count = Math.max(isSmallScreen ? 18 : 32, Math.round(width * height * density));
      stars = Array.from({ length: count }, function () {
        return {
          x: random(0, width),
          y: random(0, height),
          radius: random(0.45, isSmallScreen ? 1.25 : 1.55),
          alpha: random(0.2, 0.8),
          phase: random(0, Math.PI * 2),
          speed: random(0.003, 0.012),
          drift: random(0.025, 0.16)
        };
      });
      drawStars(0, reducedMotion.matches);
    }

    function drawStars(time, staticFrame) {
      context.clearRect(0, 0, width, height);
      stars.forEach(function (star) {
        const flicker = staticFrame ? 0.88 : 0.55 + Math.sin(time * star.speed + star.phase) * 0.35;
        const alpha = Math.max(0.08, star.alpha * flicker);
        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fillStyle = "rgba(255, 226, 160, " + alpha + ")";
        context.shadowBlur = staticFrame ? 0 : star.radius * 4;
        context.shadowColor = "rgba(246, 196, 83, " + alpha * 0.7 + ")";
        context.fill();
        star.y -= star.drift;
        if (star.y < -2) {
          star.y = height + 2;
          star.x = random(0, width);
        }
      });
      context.shadowBlur = 0;
    }

    function animate(time) {
      if (document.hidden || reducedMotion.matches) {
        animationFrame = 0;
        drawStars(0, true);
        return;
      }
      drawStars(time, false);
      animationFrame = window.requestAnimationFrame(animate);
    }

    function startAnimation() {
      if (animationFrame || document.hidden || reducedMotion.matches) {
        if (reducedMotion.matches) drawStars(0, true);
        return;
      }
      animationFrame = window.requestAnimationFrame(animate);
    }

    function stopAnimation() {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
    }

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopAnimation();
      else startAnimation();
    });
    if (typeof reducedMotion.addEventListener === "function") {
      reducedMotion.addEventListener("change", function () {
        if (reducedMotion.matches) {
          stopAnimation();
          drawStars(0, true);
        } else {
          startAnimation();
        }
      });
    }

    resize();
    startAnimation();
  }

  function fallbackConfetti(origin, count, colors) {
    const layer = document.getElementById("confetti-layer");
    if (!layer) return;

    const mobile = window.innerWidth < 768;
    const safeCount = Math.min(count, reducedMotion.matches ? 12 : (mobile ? 30 : 55));
    for (let index = 0; index < safeCount; index += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = Math.max(0, Math.min(100, origin.x * 100 + random(-12, 12))) + "%";
      piece.style.top = Math.max(0, Math.min(100, (1 - origin.y) * 100 + random(-6, 6))) + "%";
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.setProperty("--fall-duration", random(2.2, 4.2) + "s");
      piece.style.setProperty("--drift", random(-7, 7) + "rem");
      layer.appendChild(piece);
      later(function () {
        piece.remove();
      }, 4500);
    }
  }

  function burst(options) {
    const config = options || {};
    const colors = config.colors || ["#f6c453", "#ffe6a0", "#ffd6e0", "#ffffff"];
    const origin = config.origin || { x: 0.5, y: 0.65 };
    const requestedCount = config.particleCount || 55;
    const mobileCount = window.innerWidth < 768 ? Math.max(1, Math.floor(requestedCount * 0.55)) : requestedCount;
    const count = reducedMotion.matches ? Math.min(mobileCount, 12) : mobileCount;

    if (typeof window.confetti === "function") {
      window.confetti({
        particleCount: count,
        spread: config.spread || 62,
        startVelocity: config.startVelocity || 38,
        gravity: config.gravity || 0.9,
        ticks: reducedMotion.matches ? 90 : 180,
        origin: origin,
        colors: colors,
        disableForReducedMotion: true,
        zIndex: 110
      });
    } else {
      fallbackConfetti(origin, count, colors);
    }
  }

  function sideCannons() {
    burst({ particleCount: 64, spread: 72, origin: { x: 0.04, y: 0.72 } });
    burst({ particleCount: 64, spread: 72, origin: { x: 0.96, y: 0.72 } });
  }

  function createBalloons() {
    if (reducedMotion.matches) return;
    const layer = document.getElementById("balloon-layer");
    if (!layer) return;

    const palette = ["#f6c453", "#ffd6e0", "#d9b8ed", "#a8c8ca", "#f2a9a0", "#ffe6a0"];
    for (let index = 0; index < 8; index += 1) {
      const balloon = document.createElement("span");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const body = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const string = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const color = palette[index % palette.length];

      balloon.className = "birthday-balloon";
      balloon.style.left = random(4, 94) + "%";
      balloon.style.setProperty("--balloon-delay", random(0, 1.8) + "s");
      balloon.style.setProperty("--balloon-duration", random(7.5, 10.5) + "s");
      balloon.style.setProperty("--balloon-sway", random(-3, 3) + "rem");
      svg.setAttribute("viewBox", "0 0 64 100");
      svg.setAttribute("aria-hidden", "true");
      body.setAttribute("d", "M32 4C15 4 7 19 9 36c2 19 13 32 23 32s21-13 23-32C57 19 49 4 32 4Z");
      body.setAttribute("fill", color);
      body.setAttribute("fill-opacity", "0.88");
      body.setAttribute("stroke", "rgba(255,255,255,.6)");
      body.setAttribute("stroke-width", "1.5");
      string.setAttribute("d", "M32 68c-4 8 5 12 0 19s4 8 0 12");
      string.setAttribute("fill", "none");
      string.setAttribute("stroke", "rgba(255,255,255,.68)");
      string.setAttribute("stroke-width", "1.5");
      svg.append(body, string);
      balloon.appendChild(svg);
      layer.appendChild(balloon);

      const removeAfter = (random(7.5, 10.5) + 2) * 1000;
      balloon.addEventListener("animationend", function () {
        balloon.remove();
      }, { once: true });
      later(function () {
        balloon.remove();
      }, removeAfter);
    }
  }

  function startTypedWishes() {
    const target = document.getElementById("typed-wish");
    const wishes = window.BIRTHDAY_CONFIG && Array.isArray(window.BIRTHDAY_CONFIG.wishes)
      ? window.BIRTHDAY_CONFIG.wishes.filter(function (wish) { return typeof wish === "string" && wish.trim(); })
      : [];
    if (!target || !wishes.length || typedInstance || typedTimer) return;

    if (typeof window.Typed === "function" && !reducedMotion.matches) {
      typedInstance = new window.Typed(target, {
        strings: wishes,
        typeSpeed: 42,
        backSpeed: 20,
        backDelay: 1700,
        startDelay: 250,
        loop: true,
        contentType: "text",
        showCursor: false,
        smartBackspace: true
      });
      return;
    }

    if (reducedMotion.matches) {
      target.textContent = wishes[0];
      return;
    }

    let phraseIndex = 0;
    let characterIndex = 0;
    let deleting = false;
    function typeNext() {
      const phrase = wishes[phraseIndex];
      characterIndex += deleting ? -1 : 1;
      target.textContent = phrase.slice(0, characterIndex);
      let delay = deleting ? 25 : 45;

      if (!deleting && characterIndex >= phrase.length) {
        deleting = true;
        delay = 1450;
      } else if (deleting && characterIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % wishes.length;
        delay = 350;
      }
      typedTimer = window.setTimeout(typeNext, delay);
    }
    typedTimer = window.setTimeout(typeNext, 450);
  }

  function stopConfettiShow() {
    if (confettiInterval) {
      window.clearInterval(confettiInterval);
      confettiInterval = 0;
    }
  }

  function celebrateCandleOut() {
    stopConfettiShow();
    burst({ particleCount: 58, spread: 85, origin: { x: 0.5, y: 0.62 } });
    if (!reducedMotion.matches) {
      confettiInterval = window.setInterval(function () {
        burst({ particleCount: 24, spread: 72, origin: { x: random(0.25, 0.75), y: random(0.45, 0.7) } });
      }, 360);
      later(stopConfettiShow, 2500);
    }
  }

  function blowCandles() {
    candleTimers.forEach(function (timer) {
      window.clearTimeout(timer);
      timers.delete(timer);
    });
    candleTimers = [];
    const flames = Array.from(document.querySelectorAll(".candle-flame"));
    const smokeTrails = Array.from(document.querySelectorAll(".candle-smoke__trail"));
    flames.forEach(function (flame, index) {
      candleTimers.push(later(function () {
        flame.classList.add("is-out");
        if (smokeTrails[index]) smokeTrails[index].classList.add("is-smoking");
      }, reducedMotion.matches ? 0 : index * 180));
    });
  }

  function relightCandles() {
    stopConfettiShow();
    candleTimers.forEach(function (timer) {
      window.clearTimeout(timer);
      timers.delete(timer);
    });
    candleTimers = [];
    document.querySelectorAll(".candle-flame.is-out").forEach(function (flame) {
      flame.classList.remove("is-out");
    });
    document.querySelectorAll(".candle-smoke__trail").forEach(function (trail) {
      trail.classList.remove("is-smoking");
    });
  }

  function stopMicrophoneBlow() {
    if (!microphoneSession) return;
    const session = microphoneSession;
    microphoneSession = null;
    if (session.frame) window.cancelAnimationFrame(session.frame);
    if (session.stream) {
      session.stream.getTracks().forEach(function (track) {
        try { track.stop(); } catch (error) { /* Tiếp tục đóng các track và AudioContext còn lại. */ }
      });
    }
    if (session.source) {
      try { session.source.disconnect(); } catch (error) { /* Nguồn đã ngắt. */ }
    }
    if (session.context && session.context.state !== "closed") {
      try {
        const closeResult = session.context.close();
        if (closeResult && typeof closeResult.catch === "function") closeResult.catch(function () {});
      } catch (error) {
        /* Track micro vẫn đã được dừng; một AudioContext không hỗ trợ đóng không chặn giao diện. */
      }
    }
    if (typeof session.onStop === "function") session.onStop();
  }

  function startMicrophoneBlow(handlers) {
    const callbacks = handlers || {};
    const mediaDevices = navigator.mediaDevices;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;

    stopMicrophoneBlow();
    if (!window.isSecureContext || !mediaDevices || typeof mediaDevices.getUserMedia !== "function") {
      if (typeof callbacks.onError === "function") callbacks.onError("Micro cần HTTPS hoặc localhost và quyền truy cập micro. Bạn vẫn có thể thổi nến bằng nút bên cạnh.");
      return;
    }
    if (!AudioContextConstructor) {
      if (typeof callbacks.onError === "function") callbacks.onError("Trình duyệt này chưa hỗ trợ đo âm thanh. Bạn vẫn có thể dùng nút Thổi nến.");
      return;
    }

    let context;
    let resumeResult;
    try {
      context = new AudioContextConstructor();
      resumeResult = context.resume();
    } catch (error) {
      if (context && context.state !== "closed") {
        try { context.close(); } catch (closeError) { /* Không làm gián đoạn phương án thủ công. */ }
      }
      if (typeof callbacks.onError === "function") callbacks.onError("Không thể khởi động bộ đo micro. Bạn vẫn có thể thổi nến bằng nút bên cạnh.");
      return;
    }

    if (resumeResult && typeof resumeResult.catch === "function") {
      resumeResult.catch(function () {});
    }

    const session = {
      context: context,
      stream: null,
      source: null,
      frame: 0,
      onStop: callbacks.onStop
    };
    microphoneSession = session;
    if (typeof callbacks.onStart === "function") callbacks.onStart();

    let streamResult;
    try {
      streamResult = mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      stopMicrophoneBlow();
      if (typeof callbacks.onError === "function") callbacks.onError("Không truy cập được micro. Hãy kiểm tra quyền hoặc dùng nút Thổi nến.");
      return;
    }

    Promise.resolve(streamResult).then(function (stream) {
      if (microphoneSession !== session) {
        stream.getTracks().forEach(function (track) { track.stop(); });
        return;
      }
      session.stream = stream;
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.35;
      session.source = context.createMediaStreamSource(stream);
      session.source.connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      let thresholdStartedAt = 0;
      const threshold = 0.055;
      const requiredDuration = 500;

      function measure() {
        if (microphoneSession !== session) return;
        analyser.getByteTimeDomainData(samples);
        let sum = 0;
        for (let index = 0; index < samples.length; index += 1) {
          const normalized = (samples[index] - 128) / 128;
          sum += normalized * normalized;
        }
        const rms = Math.sqrt(sum / samples.length);
        const strength = Math.min(1, rms / 0.22);
        if (typeof callbacks.onProgress === "function") callbacks.onProgress(strength);

        if (rms >= threshold) {
          if (!thresholdStartedAt) thresholdStartedAt = performance.now();
          if (performance.now() - thresholdStartedAt >= requiredDuration) {
            stopMicrophoneBlow();
            if (typeof callbacks.onBlow === "function") callbacks.onBlow();
            return;
          }
        } else {
          thresholdStartedAt = 0;
        }
        session.frame = window.requestAnimationFrame(measure);
      }
      session.frame = window.requestAnimationFrame(measure);
    }).catch(function () {
      if (microphoneSession === session) stopMicrophoneBlow();
      if (typeof callbacks.onError === "function") callbacks.onError("Không thể dùng micro. Hãy cấp quyền truy cập hoặc thổi nến bằng nút bên cạnh.");
    });
  }

  function clearTypewriterTimers() {
    typewriterTimers.forEach(function (timer) {
      window.clearTimeout(timer);
      timers.delete(timer);
    });
    typewriterTimers = [];
  }

  function revealLetterImmediately() {
    const content = document.getElementById("letter-content");
    if (!content) return;
    clearTypewriterTimers();
    content.classList.remove("is-unopened", "is-typing");
    content.classList.add("is-revealed");
    if (window.BIRTHDAY_CONFIG && typeof window.BIRTHDAY_CONFIG.letterSignature === "string") {
      const signature = document.querySelector(".letter-signature .script-text");
      if (signature) signature.textContent = window.BIRTHDAY_CONFIG.letterSignature;
    }
    content.querySelectorAll("p").forEach(function (paragraph) {
      if (paragraph.dataset.fullText) paragraph.textContent = paragraph.dataset.fullText;
    });
    const button = document.getElementById("read-letter");
    if (button) {
      button.textContent = "Đã đọc xong";
      button.disabled = true;
    }
  }

  function typeLetter() {
    const content = document.getElementById("letter-content");
    if (!content || content.classList.contains("is-revealed") || content.classList.contains("is-typing")) return;

    const paragraphs = Array.from(content.querySelectorAll("p"));
    content.classList.remove("is-unopened");
    content.classList.add("is-typing");
    paragraphs.forEach(function (paragraph) {
      paragraph.dataset.fullText = paragraph.textContent.trim();
      paragraph.textContent = "";
    });

    let paragraphIndex = 0;
    let characterIndex = 0;
    const charactersPerStep = reducedMotion.matches ? 14 : 3;
    const typeChunk = function () {
      const paragraph = paragraphs[paragraphIndex];
      if (!paragraph) {
        content.classList.remove("is-typing");
        content.classList.add("is-revealed");
        const button = document.getElementById("read-letter");
        if (button) {
          button.textContent = "Đã đọc xong";
          button.disabled = true;
        }
        return;
      }

      const fullText = paragraph.dataset.fullText || "";
      characterIndex = Math.min(fullText.length, characterIndex + charactersPerStep);
      paragraph.textContent = fullText.slice(0, characterIndex);
      if (characterIndex >= fullText.length) {
        paragraphIndex += 1;
        characterIndex = 0;
        typewriterTimers.push(later(typeChunk, reducedMotion.matches ? 0 : 220));
      } else {
        typewriterTimers.push(later(typeChunk, reducedMotion.matches ? 0 : 22));
      }
    };
    typewriterTimers.push(later(typeChunk, reducedMotion.matches ? 0 : 250));
  }

  function openLetter() {
    const envelope = document.getElementById("birthday-envelope");
    if (!envelope) return;
    const opening = !envelope.classList.contains("is-open");
    envelope.classList.toggle("is-open", opening);
    envelope.setAttribute("aria-expanded", String(opening));
    if (opening) typeLetter();
  }

  function setupScrollReveals() {
    const elements = Array.from(document.querySelectorAll('[data-reveal="fade-up"]'));
    if (!elements.length) return;

    if (reducedMotion.matches) {
      elements.forEach(function (element) { element.classList.add("is-visible"); });
      return;
    }

    const gsapTargets = new Set();
    function activateGsapReveals() {
      const gsap = window.gsap;
      const scrollTrigger = window.ScrollTrigger;
      if (!gsap || !scrollTrigger || typeof gsap.fromTo !== "function") return;

      gsap.registerPlugin(scrollTrigger);
      elements.forEach(function (element) {
        if (element.classList.contains("is-visible")) return;
        gsapTargets.add(element);
        gsap.fromTo(element, { y: 30, autoAlpha: 0 }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.75,
          ease: "power2.out",
          onComplete: function () { element.classList.add("is-visible"); },
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true
          }
        });
      });
    }

    function revealInView() {
      scrollCheckFrame = 0;
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      elements.forEach(function (element) {
        if (gsapTargets.has(element) || element.classList.contains("is-visible")) return;
        const bounds = element.getBoundingClientRect();
        if (bounds.top < viewportHeight * 0.9 && bounds.bottom > 0) {
          element.classList.add("is-visible");
        }
      });
    }

    function queueRevealCheck() {
      if (!scrollCheckFrame) scrollCheckFrame = window.requestAnimationFrame(revealInView);
    }

    activateGsapReveals();
    window.addEventListener("birthday:gsap-ready", activateGsapReveals, { once: true });
    window.addEventListener("scroll", queueRevealCheck, { passive: true });
    window.addEventListener("resize", queueRevealCheck, { passive: true });
    revealInView();
  }

  function init() {
    document.documentElement.classList.add("effects-ready");
    initializeStarCanvas();
    setupScrollReveals();
  }

  function startBirthday() {
    const overlay = document.getElementById("intro");
    const gift = document.querySelector(".gift-wrap");
    const button = document.getElementById("open-surprise");
    if (!overlay || overlay.classList.contains("is-closing") || overlay.classList.contains("is-opening")) return;
    overlay.classList.add("is-opening");
    if (button) button.disabled = true;

    if (window.gsap && gift) {
      const lid = gift.querySelector(".gift-lid");
      const timeline = window.gsap.timeline({
        onComplete: function () {
          overlay.classList.remove("is-open", "is-opening");
          overlay.classList.add("is-closing");
          document.body.classList.remove("is-locked");
          if (button) button.disabled = false;
          later(function () { overlay.classList.remove("is-closing"); }, 750);
          sideCannons();
          createBalloons();
          startTypedWishes();
        }
      });
      if (lid) timeline.to(lid, { y: -38, rotation: -18, transformOrigin: "50% 100%", duration: 0.42, ease: "back.out(1.5)" });
      timeline.to(gift, { scale: 1.08, opacity: 0.65, duration: 0.28, ease: "power1.out" }, lid ? "-=0.12" : undefined);
      timeline.to(overlay, { autoAlpha: 0, duration: 0.62, ease: "power2.inOut" }, "-=0.04");
      return;
    }

    if (gift) {
      const lid = gift.querySelector(".gift-lid");
      if (lid) lid.classList.add("is-lifted");
    }
    later(function () {
      overlay.classList.remove("is-open", "is-opening");
      overlay.classList.add("is-closing");
      document.body.classList.remove("is-locked");
      if (button) button.disabled = false;
      later(function () { overlay.classList.remove("is-closing"); }, 750);
      sideCannons();
      createBalloons();
      startTypedWishes();
    }, reducedMotion.matches ? 20 : 550);
  }

  function restartBirthday() {
    stopConfettiShow();
    stopMicrophoneBlow();
    const overlay = document.getElementById("intro");
    const button = document.getElementById("open-surprise");
    clearTypewriterTimers();
    document.querySelectorAll(".birthday-balloon").forEach(function (balloon) { balloon.remove(); });
    document.querySelectorAll(".memory-card.is-flipped").forEach(function (card) {
      card.classList.remove("is-flipped");
      card.setAttribute("aria-pressed", "false");
    });
    const envelope = document.getElementById("birthday-envelope");
    if (envelope) {
      envelope.classList.remove("is-open");
      envelope.setAttribute("aria-expanded", "false");
    }
    const letterContent = document.getElementById("letter-content");
    if (letterContent) {
      letterContent.classList.remove("is-typing", "is-revealed");
      letterContent.classList.add("is-unopened");
      letterContent.querySelectorAll("p").forEach(function (paragraph) {
        if (paragraph.dataset.fullText) {
          paragraph.textContent = paragraph.dataset.fullText;
          delete paragraph.dataset.fullText;
        }
      });
    }
    const readButton = document.getElementById("read-letter");
    if (readButton) {
      readButton.textContent = "Đọc ngay";
      readButton.disabled = false;
    }
    relightCandles();
    const wish = document.getElementById("wish-result");
    if (wish) wish.textContent = "";
    const prompt = document.getElementById("wish-prompt");
    if (prompt) prompt.textContent = "Nhắm mắt lại, ước một điều thật đẹp nhé…";
    const candleButton = document.getElementById("blow-candles");
    if (candleButton) candleButton.innerHTML = '<span aria-hidden="true">✧</span> Thổi nến';
    if (overlay) {
      overlay.classList.remove("is-closing", "is-opening");
      overlay.classList.add("is-open");
      const lid = overlay.querySelector(".gift-lid");
      if (lid) lid.classList.remove("is-lifted");
      if (button) button.disabled = false;
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
      const lockWhenAtTop = function () {
        if (!overlay.classList.contains("is-open") || overlay.classList.contains("is-opening")) return;
        if (window.scrollY <= 1) {
          document.body.classList.add("is-locked");
        } else {
          later(lockWhenAtTop, 100);
        }
      };
      lockWhenAtTop();
      if (overlay.focus) overlay.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
    }
  }

  window.BirthdayEffects = Object.freeze({
    init: init,
    startBirthday: startBirthday,
    restartBirthday: restartBirthday,
    burst: burst,
    sideCannons: sideCannons,
    celebrateCandleOut: celebrateCandleOut,
    blowCandles: blowCandles,
    relightCandles: relightCandles,
    startMicrophoneBlow: startMicrophoneBlow,
    stopMicrophoneBlow: stopMicrophoneBlow,
    openLetter: openLetter,
    revealLetterImmediately: revealLetterImmediately
  });
}());
