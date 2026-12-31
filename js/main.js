/* Kết nối các điều khiển của giao diện với hiệu ứng và dữ liệu cấu hình. */
(function () {
  "use strict";

  const config = window.BIRTHDAY_CONFIG || {};
  const effects = window.BirthdayEffects;
  let musicController = null;

  function setText(selector, value) {
    const element = document.querySelector(selector);
    if (element && typeof value === "string") element.textContent = value;
  }

  function personalizePage() {
    const name = typeof config.recipientName === "string" && config.recipientName.trim()
      ? config.recipientName.trim()
      : "bạn";
    document.title = config.pageTitle || ("Chúc mừng sinh nhật, " + name + "!");
    setText("#recipient-name-intro", name);
    setText("#recipient-name-hero", name);
    setText("#recipient-age", String(config.age || ""));
    setText(".site-footer p", "Được làm bằng ♡ dành riêng cho " + name);
    setText(".envelope__letter > span:first-child", "Gửi " + name + ",");
    setText(".letter-paper__date", "Gửi " + name + ", với thật nhiều thương mến");
    setText(".letter-signature .script-text", config.letterSignature || "Người luôn quý bạn");
    setText("#music-title", config.music && config.music.title ? config.music.title : "Giai điệu sinh nhật");

    const titleMeta = document.querySelector('meta[property="og:title"]');
    if (titleMeta) titleMeta.content = document.title;
  }

  function connectGallery() {
    document.querySelectorAll(".memory-card").forEach(function (card) {
      function toggleCard() {
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(flipped));
      }
      card.addEventListener("click", toggleCard);
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleCard();
        }
      });
    });
  }

  function renderMemories() {
    const gallery = document.getElementById("memory-gallery");
    const memories = Array.isArray(config.memories)
      ? config.memories.filter(function (memory) {
        return memory && typeof memory.title === "string" && typeof memory.caption === "string";
      })
      : [];
    if (!gallery || !memories.length) return;

    const cards = Array.from(gallery.querySelectorAll(".memory-card"));
    const template = cards[0];
    if (!template) return;

    const placeholderNames = ["sunshine", "sunset", "journey", "starlight", "tea", "wishes"];
    memories.forEach(function (memory, index) {
      let card = cards[index];
      const isNewCard = !card;
      if (!card) {
        card = template.cloneNode(true);
        gallery.appendChild(card);
      }

      const title = card.querySelector(".memory-card__front h3");
      const date = card.querySelector(".memory-card__front > p");
      const caption = card.querySelector(".memory-card__back p");
      const photo = card.querySelector(".polaroid-photo");
      card.classList.remove("memory-card--tilt-left", "memory-card--tilt-right");
      card.classList.add(index % 2 === 0 ? "memory-card--tilt-left" : "memory-card--tilt-right");
      if (title) title.textContent = memory.title;
      if (date) date.textContent = typeof memory.date === "string" ? memory.date : "";
      if (caption) caption.textContent = memory.caption;
      card.setAttribute("aria-label", "Lật thẻ kỷ niệm: " + memory.title);

      const placeholder = placeholderNames.includes(memory.placeholder) ? memory.placeholder : "sunshine";
      if (photo) {
        if (isNewCard) {
          const placeholderArt = photo.querySelector("svg");
          if (placeholderArt) placeholderArt.remove();
        }
        placeholderNames.forEach(function (name) {
          photo.classList.remove("photo-art--" + name);
        });
        photo.classList.add("photo-art--" + placeholder);
        photo.setAttribute("aria-label", "Ảnh kỷ niệm: " + memory.title);
        const existingImage = photo.querySelector("img");
        if (existingImage) existingImage.remove();

        const imagePath = typeof memory.image === "string" ? memory.image.trim() : "";
        if (imagePath) {
          const image = document.createElement("img");
          image.alt = memory.title;
          image.loading = "lazy";
          image.decoding = "async";
          image.addEventListener("load", function () {
            image.classList.add("is-loaded");
          }, { once: true });
          image.addEventListener("error", function () {
            image.remove();
          }, { once: true });
          image.src = imagePath;
          photo.appendChild(image);
        }
      }
    });

    cards.slice(memories.length).forEach(function (card) {
      card.remove();
    });
  }

  function connectCandles() {
    const button = document.getElementById("blow-candles");
    const micButton = document.getElementById("mic-blow");
    const scene = document.querySelector(".cake-scene");
    const wishResult = document.getElementById("wish-result");
    const wishPrompt = document.getElementById("wish-prompt");
    const micFeedback = document.getElementById("mic-feedback");
    const micStatus = document.getElementById("mic-status");
    const micMeter = document.getElementById("mic-meter-level");
    const micRing = document.getElementById("mic-ring-level");
    if (!button || !scene || !wishResult) return;

    let blownOut = false;
    let wishIndex = 0;
    const wishes = Array.isArray(config.wishes) && config.wishes.length
      ? config.wishes
      : ["Mong điều ước đẹp nhất của bạn sớm thành hiện thực!"];

    function updateMicFeedback(strength, message) {
      if (micFeedback) micFeedback.hidden = false;
      if (micStatus && typeof message === "string") micStatus.textContent = message;
      if (micMeter) micMeter.style.width = Math.round(Math.max(0, Math.min(1, strength)) * 100) + "%";
      if (micRing) micRing.style.transform = "scale(" + (0.72 + Math.max(0, Math.min(1, strength)) * 0.62) + ")";
      if (micFeedback) micFeedback.style.setProperty("--blow-strength", Math.max(0, Math.min(1, strength)));
    }

    function resetMicButton() {
      if (!micButton) return;
      micButton.disabled = false;
      micButton.setAttribute("aria-pressed", "false");
      micButton.innerHTML = '<span aria-hidden="true">♩</span> Dùng micro để thổi';
    }

    function extinguishCandles() {
      if (blownOut) return;
      blownOut = true;
      scene.classList.add("is-blown");
      if (effects) {
        effects.stopMicrophoneBlow();
        effects.blowCandles();
        effects.celebrateCandleOut();
      }
      resetMicButton();
      if (micFeedback) micFeedback.hidden = true;
      if (wishPrompt) wishPrompt.textContent = "Điều ước của bạn đã được gửi đến những vì sao ✨";
      wishResult.textContent = wishes[wishIndex % wishes.length];
      wishIndex += 1;
      button.innerHTML = '<span aria-hidden="true">✧</span> Thắp lại nến';
    }

    button.addEventListener("click", function () {
      if (!blownOut) {
        extinguishCandles();
      } else {
        blownOut = false;
        scene.classList.remove("is-blown");
        if (effects) {
          effects.stopMicrophoneBlow();
          effects.relightCandles();
        }
        wishResult.textContent = "";
        if (wishPrompt) wishPrompt.textContent = "Nhắm mắt lại, ước một điều thật đẹp nhé…";
        button.innerHTML = '<span aria-hidden="true">✧</span> Thổi nến';
        resetMicButton();
        if (micFeedback) micFeedback.hidden = true;
      }
    });

    if (micButton) {
      micButton.addEventListener("click", function () {
        if (micButton.getAttribute("aria-pressed") === "true") {
          if (effects) effects.stopMicrophoneBlow();
          resetMicButton();
          updateMicFeedback(0, "Đã dừng micro. Bạn vẫn có thể thổi nến bằng nút bấm.");
          return;
        }

        if (!effects || typeof effects.startMicrophoneBlow !== "function") {
          updateMicFeedback(0, "Micro chưa sẵn sàng. Bạn vẫn có thể thổi nến bằng nút bấm.");
          return;
        }

        micButton.disabled = true;
        micButton.setAttribute("aria-pressed", "true");
        micButton.innerHTML = '<span aria-hidden="true">…</span> Đang kết nối micro';
        effects.startMicrophoneBlow({
          onStart: function () {
            micButton.disabled = false;
            micButton.innerHTML = '<span aria-hidden="true">◉</span> Dừng micro';
            updateMicFeedback(0, "Đang nghe — hãy thổi nhẹ về phía micro.");
          },
          onProgress: function (strength) {
            updateMicFeedback(strength, strength > 0.08 ? "Đang đo hơi thổi…" : "Đang nghe — hãy thổi nhẹ về phía micro.");
          },
          onBlow: function () {
            extinguishCandles();
            updateMicFeedback(1, "Đã nhận hơi thổi — nến đang tắt!");
          },
          onError: function (message) {
            resetMicButton();
            updateMicFeedback(0, message);
          },
          onStop: function () {
            resetMicButton();
            if (micFeedback) micFeedback.hidden = true;
          }
        });
      });
    }
  }

  function connectLetter() {
    const envelope = document.getElementById("birthday-envelope");
    const readButton = document.getElementById("read-letter");
    if (envelope && effects) {
      envelope.addEventListener("click", function (event) {
        if (event.target.closest("button")) return;
        effects.openLetter();
      });
      envelope.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          effects.openLetter();
        }
      });
    }
    if (readButton && effects) {
      readButton.addEventListener("click", function () {
        if (envelope && !envelope.classList.contains("is-open")) {
          envelope.classList.add("is-open");
          envelope.setAttribute("aria-expanded", "true");
        }
        effects.revealLetterImmediately();
      });
    }
  }

  function connectMusicPlayer() {
    const player = document.getElementById("music-player");
    const toggle = document.getElementById("music-toggle");
    const stateIcon = toggle && toggle.querySelector(".music-state-icon");
    const volume = document.getElementById("music-volume");
    const info = document.getElementById("music-info");
    const label = player && player.querySelector(".music-label");
    const title = document.getElementById("music-title");
    const collapseButton = document.getElementById("music-collapse");
    if (!player || !toggle || !volume) return;

    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    const melody = [
      [392.00, 0.75], [392.00, 0.25], [440.00, 1], [392.00, 1], [523.25, 1], [493.88, 2],
      [392.00, 0.75], [392.00, 0.25], [440.00, 1], [392.00, 1], [587.33, 1], [523.25, 2],
      [392.00, 0.75], [392.00, 0.25], [783.99, 1], [659.25, 1], [523.25, 1], [493.88, 1], [440.00, 2],
      [698.46, 0.75], [698.46, 0.25], [659.25, 1], [523.25, 1], [587.33, 1], [523.25, 2]
    ];
    const beatSeconds = 0.38;
    const melodyDuration = melody.reduce(function (total, note) {
      return total + note[1] * beatSeconds;
    }, 0);
    let audio = null;
    let audioFailed = false;
    let playing = false;
    let audioContext = null;
    let mediaSource = null;
    let masterGain = null;
    let gainConnected = false;
    let fadeFrame = 0;
    let melodyTimer = 0;
    let activeOscillators = [];

    try {
      const source = config.music && typeof config.music.src === "string" ? config.music.src : "";
      if (source) {
        audio = new window.Audio(source);
        audio.loop = true;
        audio.preload = "auto";
      }
    } catch (error) {
      audioFailed = true;
    }

    function setPlaying(isPlaying) {
      const wasPlaying = playing;
      playing = isPlaying;
      toggle.classList.toggle("is-playing", isPlaying);
      if (isPlaying) {
        toggle.classList.add("is-spinning");
        toggle.classList.remove("is-paused");
      } else if (wasPlaying) {
        toggle.classList.add("is-spinning", "is-paused");
      }
      toggle.setAttribute("aria-pressed", String(isPlaying));
      toggle.setAttribute("aria-label", isPlaying ? "Tạm dừng nhạc" : "Phát nhạc");
      if (stateIcon) stateIcon.textContent = isPlaying ? "Ⅱ" : "▶";
    }

    function ensureAudioContext() {
      if (!AudioContextConstructor) return null;
      try {
        if (!audioContext) audioContext = new AudioContextConstructor();
        if (!masterGain) {
          masterGain = audioContext.createGain();
          masterGain.gain.value = Math.max(0, Math.min(1, Number(volume.value)));
          masterGain.connect(audioContext.destination);
        }
        if (!audio || audioFailed) gainConnected = true;
        if (audio && !audioFailed && !mediaSource && typeof audioContext.createMediaElementSource === "function") {
          mediaSource = audioContext.createMediaElementSource(audio);
          mediaSource.connect(masterGain);
          gainConnected = true;
        }
        return audioContext;
      } catch (error) {
        gainConnected = false;
        return null;
      }
    }

    function setGain(value, rampSeconds) {
      const level = Math.max(0, Math.min(1, value));
      if (gainConnected && masterGain && audioContext) {
        try {
          const parameter = masterGain.gain;
          const now = audioContext.currentTime;
          parameter.cancelScheduledValues(now);
          parameter.setValueAtTime(parameter.value, now);
          if (rampSeconds > 0 && typeof parameter.linearRampToValueAtTime === "function") {
            parameter.linearRampToValueAtTime(level, now + rampSeconds);
          } else {
            parameter.setValueAtTime(level, now);
          }
          return true;
        } catch (error) {
          gainConnected = false;
        }
      }

      if (audio && !audioFailed) {
        try {
          audio.volume = level;
          return Math.abs(audio.volume - level) < 0.02;
        } catch (error) {
          return false;
        }
      }
      return false;
    }

    function fadeToTarget() {
      if (fadeFrame) window.cancelAnimationFrame(fadeFrame);
      const targetLevel = Math.max(0, Math.min(1, Number(volume.value)));
      if (setGain(0, 0)) {
        setGain(targetLevel, 1.5);
        return;
      }

      const startTime = performance.now();
      function updateFade(now) {
        const progress = Math.min(1, (now - startTime) / 1500);
        setGain(targetLevel * progress, 0);
        if (progress < 1 && playing) fadeFrame = window.requestAnimationFrame(updateFade);
        else fadeFrame = 0;
      }
      fadeFrame = window.requestAnimationFrame(updateFade);
    }

    function stopMelody() {
      if (melodyTimer) {
        window.clearTimeout(melodyTimer);
        melodyTimer = 0;
      }
      activeOscillators.forEach(function (oscillator) {
        try { oscillator.stop(); } catch (error) { /* Nốt đã kết thúc. */ }
      });
      activeOscillators = [];
    }

    function scheduleMelody() {
      if (!playing || !audioContext || !gainConnected || !masterGain) return;
      stopMelody();
      let noteStart = audioContext.currentTime + 0.035;
      const melodyGain = 0.38;

      melody.forEach(function (note) {
        const duration = note[1] * beatSeconds;
        const oscillator = audioContext.createOscillator();
        const envelope = audioContext.createGain();
        const attack = Math.min(0.045, duration * 0.18);
        const release = Math.min(0.16, duration * 0.35);

        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(note[0], noteStart);
        envelope.gain.setValueAtTime(0.0001, noteStart);
        envelope.gain.exponentialRampToValueAtTime(melodyGain, noteStart + attack);
        envelope.gain.setValueAtTime(melodyGain, noteStart + Math.max(attack, duration - release));
        envelope.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration);
        oscillator.connect(envelope);
        envelope.connect(masterGain);
        oscillator.start(noteStart);
        oscillator.stop(noteStart + duration + 0.02);
        activeOscillators.push(oscillator);
        noteStart += duration;
      });

      melodyTimer = window.setTimeout(function () {
        melodyTimer = 0;
        scheduleMelody();
      }, Math.max(100, (melodyDuration - 0.05) * 1000));
    }

    function showFallbackLabel() {
      if (label) label.textContent = "Hộp nhạc sinh nhật";
      if (title) title.textContent = "Happy Birthday · Hộp nhạc";
    }

    function useFallback(shouldPlay) {
      const firstFailure = !audioFailed;
      audioFailed = true;
      if (audio && firstFailure) {
        try {
          audio.pause();
          audio.removeAttribute("src");
          audio.load();
        } catch (error) {
          /* Giữ phần giao diện ổn định nếu trình duyệt không làm mới media được. */
        }
      }
      showFallbackLabel();
      const context = ensureAudioContext();
      if (!context || !masterGain || !gainConnected) {
        setPlaying(false);
        return;
      }

      if (!shouldPlay) {
        stopMelody();
        setPlaying(false);
        return;
      }

      let resumeResult;
      try {
        resumeResult = context.resume();
      } catch (error) {
        setPlaying(false);
        return;
      }
      Promise.resolve(resumeResult).then(function () {
        setGain(0, 0);
        setGain(Math.max(0, Math.min(1, Number(volume.value))), 1.5);
        setPlaying(true);
        scheduleMelody();
      }).catch(function () {
        setPlaying(false);
      });
    }

    function startMusicFromGesture() {
      const context = ensureAudioContext();
      if (audio && !audioFailed) {
        setPlaying(true);
        setGain(0, 0);
        let playResult;
        try {
          /* Gọi trực tiếp trong click gốc để giữ transient user activation. */
          playResult = audio.play();
        } catch (error) {
          useFallback(true);
          return;
        }
        if (playResult && typeof playResult.then === "function") {
          playResult.then(function () {
            setPlaying(true);
            if (gainConnected) {
              setGain(0, 0);
              setGain(Math.max(0, Math.min(1, Number(volume.value))), 1.5);
            } else {
              fadeToTarget();
            }
          }).catch(function () {
            useFallback(true);
          });
        } else {
          setPlaying(true);
          if (gainConnected) setGain(Math.max(0, Math.min(1, Number(volume.value))), 1.5);
          else fadeToTarget();
        }
        if (context && context.state === "suspended") {
          try {
            const resumeResult = context.resume();
            if (resumeResult && typeof resumeResult.catch === "function") resumeResult.catch(function () {});
          } catch (error) {
            /* MP3 vẫn tiếp tục phát trực tiếp nếu Web Audio không khả dụng. */
          }
        }
        return;
      }
      useFallback(true);
    }

    function pauseMusic() {
      if (fadeFrame) {
        window.cancelAnimationFrame(fadeFrame);
        fadeFrame = 0;
      }
      if (audio && !audioFailed) {
        try { audio.pause(); } catch (error) { /* Luôn phản hồi nút tạm dừng. */ }
      }
      stopMelody();
      if (audioContext && audioContext.state === "running") {
        try {
          const suspendResult = audioContext.suspend();
          if (suspendResult && typeof suspendResult.catch === "function") suspendResult.catch(function () {});
        } catch (error) {
          /* Trạng thái nút vẫn được đồng bộ khi AudioContext không khả dụng. */
        }
      }
      setPlaying(false);
    }

    function togglePlayback() {
      if (playing) pauseMusic();
      else startMusicFromGesture();
    }

    if (audio) {
      audio.addEventListener("error", function () {
        useFallback(playing);
      });
      audio.addEventListener("ended", function () {
        if (!audio.loop) setPlaying(false);
      });
    } else {
      showFallbackLabel();
    }

    toggle.addEventListener("click", togglePlayback);
    volume.addEventListener("input", function () {
      const targetLevel = Math.max(0, Math.min(1, Number(volume.value)));
      if (audioFailed || gainConnected) setGain(targetLevel, 0);
      else if (audio) {
        try { audio.volume = targetLevel; } catch (error) { /* iOS có thể quản lý âm lượng ở cấp hệ thống. */ }
      }
    });

    if (collapseButton && info) {
      if (window.matchMedia("(max-width: 420px)").matches) player.classList.add("is-collapsed");
      function syncCollapsedState() {
        const collapsed = player.classList.contains("is-collapsed");
        collapseButton.setAttribute("aria-expanded", String(!collapsed));
        collapseButton.setAttribute("aria-label", collapsed ? "Mở rộng trình phát" : "Thu gọn trình phát");
        collapseButton.querySelector("span").textContent = collapsed ? "⌃" : "⌄";
        info.setAttribute("aria-hidden", String(collapsed));
        info.inert = collapsed;
        volume.tabIndex = collapsed ? -1 : 0;
      }
      syncCollapsedState();
      collapseButton.addEventListener("click", function () {
        player.classList.toggle("is-collapsed");
        syncCollapsedState();
      });
    }

    musicController = {
      startFromGesture: startMusicFromGesture,
      toggle: togglePlayback,
      pause: pauseMusic
    };
  }

  function connectButtons() {
    const openButton = document.getElementById("open-surprise");
    const moreConfetti = document.getElementById("more-confetti");
    const restart = document.getElementById("restart-surprise");

    if (openButton) {
      openButton.addEventListener("click", function () {
        if (musicController) musicController.startFromGesture();
        if (effects) effects.startBirthday();
      });
    }
    if (moreConfetti && effects) {
      moreConfetti.addEventListener("click", function () {
        effects.burst({
          particleCount: 100,
          spread: 100,
          startVelocity: 48,
          origin: { x: 0.5, y: 0.67 },
          colors: ["#f6c453", "#ffe6a0", "#ffd6e0", "#efa9bd"]
        });
        if (typeof window.confetti === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          effects.burst({
            particleCount: 35,
            spread: 130,
            startVelocity: 28,
            origin: { x: 0.23, y: 0.68 },
            colors: ["#f6c453", "#ffd6e0", "#ffe6a0"]
          });
          effects.burst({
            particleCount: 35,
            spread: 130,
            startVelocity: 28,
            origin: { x: 0.77, y: 0.68 },
            colors: ["#f6c453", "#ffd6e0", "#ffe6a0"]
          });
        } else {
          effects.sideCannons();
        }
      });
    }
    if (restart && effects) restart.addEventListener("click", effects.restartBirthday);
  }

  function init() {
    personalizePage();
    renderMemories();
    if (effects) effects.init();
    connectGallery();
    connectCandles();
    connectLetter();
    connectMusicPlayer();
    connectButtons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
}());
