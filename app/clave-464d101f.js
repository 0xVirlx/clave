// Personal add-on over refurnish: tok/s meter in the composer footer.
(() => {
  const ID = "clave-meters";
  const ACCENT = "var(--app-theme-accent, #a78bfa)";
  // Speed is a rolling equalizer.
  const BARS = 10;
  const meter = (name, label, parts) =>
    `<span data-m="${name}" style="display:inline-flex;align-items:center;gap:6px">` +
    `<span style="display:inline-flex;align-items:flex-end;gap:1px;height:12px">${parts}</span>` +
    `<span style="font-variant-numeric:tabular-nums"><span data-value></span> ${label}</span></span>`;
  const cells = (count, style) => `<i style="display:block;${style}"></i>`.repeat(count);
  const faint = "color-mix(in srgb, currentColor 18%, transparent)";
  let history = Array(BARS).fill(0);

  let rate = null;
  let peak = 0;
  let readAt = 0;
  let turnId = null;
  let estimated = false;

  const ms = (time) => (time == null ? NaN : (time.epochMilliseconds ?? Date.parse(time)));
  const THINKING = new Set(["assistant_message", "reasoning", "user_message"]);

  // Time the turn spent in tools, approvals and compaction; overlapping ones count once.
  function toolMs(items, turn, from, to) {
    let busy = 0;
    let end = from;
    const spans = (items ?? [])
      .filter((item) => item.providerTurnId === turn.id && !THINKING.has(item.type))
      .map((item) => [Math.max(from, ms(item.startedAt)), Math.min(to, ms(item.completedAt))])
      .filter(([start, stop]) => stop > start)
      .sort((left, right) => left[0] - right[0]);
    for (const [start, stop] of spans) {
      if (stop <= end) continue;
      busy += stop - Math.max(start, end);
      end = stop;
    }
    return busy;
  }

  // One formula for every provider and model, after OMP's token-rate meter: output tokens
  // (reported, or about 4 characters each) over non-tool time, pooled across replies
  // with 5 s, 20 s and 80 s half-lives of generation time.
  const HALF_LIVES = [5000, 20000, 80000];
  const cache = new Map();

  // A tool's time starts while the model is still typing its arguments, so that time is
  // subtracted with the tool. Its tokens therefore leave the count as well.
  function characters(items, turn) {
    let text = 0;
    let args = 0;
    for (const item of items ?? []) {
      if (item.providerTurnId !== turn.id || item.type === "user_message") continue;
      if (THINKING.has(item.type)) text += item.text?.length ?? 0;
      else if (item.input != null)
        args += typeof item.input === "string" ? item.input.length : JSON.stringify(item.input).length;
    }
    return { text: text / 4, args: args / 4 };
  }

  function sample(turn, items, to) {
    const from = ms(turn.startedAt);
    const reported = turn.turnTokenUsage?.outputTokens;
    const { text, args } = characters(items, turn);
    const tokens = reported > 0 ? Math.max(reported - args, reported * 0.1) : text;
    const active = Math.max((to - from) * 0.1, to - from - toolMs(items, turn, from, to));
    return tokens > 0 && active >= 1000 ? { tokens, ms: active, estimated: !(reported > 0) } : null;
  }

  // While a reply streams, its text is only on screen: the turn data holds it back.
  let typed = { node: null, length: 0, at: 0, parts: [] };

  function streaming() {
    const node = [...document.querySelectorAll(".chat-markdown")].at(-1);
    const now = Date.now();
    const length = node?.textContent.length ?? 0;
    if (node !== typed.node) typed = { node, length, at: 0, parts: [] };
    else if (length > typed.length) {
      const gap = now - typed.at;
      if (gap < 4000) typed.parts.push({ tokens: (length - typed.length) / 4, ms: gap });
      typed.length = length;
      typed.at = now;
      while (typed.parts.reduce((total, part) => total + part.ms, 0) > 8000 && typed.parts.length > 1)
        typed.parts.shift();
    }
    const ms = typed.parts.reduce((total, part) => total + part.ms, 0);
    if (now - typed.at > 4000 || ms < 800) return null;
    return (typed.parts.reduce((total, part) => total + part.tokens, 0) / ms) * 1000;
  }

  // With the optional helper (sidecar/), growth is read from T3's saved data, so hidden
  // reasoning counts too. Without it, only the text on screen does.
  let saved = { thread: null, turn: null, chars: 0, at: 0, parts: [] };

  async function poll() {
    // The desktop app routes in the hash (#/env/thread); a browser routes in the path.
    const route = location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname;
    const thread = decodeURIComponent(route.split("?")[0].split("/").filter(Boolean).at(-1) ?? "");
    try {
      if (!thread) return;
      const data = await (await fetch(`http://127.0.0.1:47733/${thread}`)).json();
      const now = Date.now();
      if (thread !== saved.thread || data.turn !== saved.turn)
        saved = { thread, turn: data.turn, chars: data.chars, at: now, parts: [] };
      else if (data.chars > saved.chars) {
        const gap = now - saved.at;
        if (gap < 6000) saved.parts.push({ tokens: (data.chars - saved.chars) / 4, ms: gap });
        saved.chars = data.chars;
        saved.at = now;
        while (saved.parts.reduce((total, part) => total + part.ms, 0) > 8000 && saved.parts.length > 1)
          saved.parts.shift();
      }
    } catch {
      saved.parts = [];
    } finally {
      setTimeout(poll, 1000);
    }
  }
  poll();

  function helper() {
    const ms = saved.parts.reduce((total, part) => total + part.ms, 0);
    if (Date.now() - saved.at > 5000 || ms < 800) return null;
    return (saved.parts.reduce((total, part) => total + part.tokens, 0) / ms) * 1000;
  }

  // Between tool calls a running turn reports each request's own output tokens.
  let requests = { turn: null, at: null, samples: [] };

  function request(turn, items) {
    const at = ms(turn.tokenUsage?.updatedAt);
    if (turn.id !== requests.turn) requests = { turn: turn.id, at: null, samples: [] };
    if (!(at > 0) || at === requests.at) return;
    const tokens = turn.tokenUsage.outputTokens;
    if (requests.at !== null && tokens > 0) {
      const active = at - requests.at - toolMs(items, turn, requests.at, at);
      if (active >= 1000) requests.samples.push({ tokens, ms: active });
    }
    requests.at = at;
  }

  function pooled(samples) {
    const tokens = HALF_LIVES.map(() => 0);
    const time = HALF_LIVES.map(() => 0);
    for (const each of samples) {
      HALF_LIVES.forEach((half, index) => {
        const kept = 2 ** (-each.ms / half);
        const weight = (half / Math.LN2) * (1 - kept);
        tokens[index] = tokens[index] * kept + (each.tokens / each.ms) * weight;
        time[index] = time[index] * kept + weight;
      });
    }
    const sum = (values) => values.reduce((total, value) => total + value, 0);
    return (sum(tokens) / sum(time)) * 1000;
  }

  function show(value, guess, key, every) {
    rate = value;
    estimated = guess;
    peak = Math.max(peak, value);
    const now = Date.now();
    if (key !== turnId || (every && now - readAt > every)) {
      turnId = key;
      readAt = now;
      history = [...history.slice(1), value];
    }
  }

  function measure(turns, items) {
    const samples = [];
    let running = null;
    const ordered = [...(turns ?? [])].sort((left, right) => ms(left.startedAt) - ms(right.startedAt));
    for (const turn of ordered) {
      if (turn.status === "running") running = turn;
      if (turn.status !== "completed" || turn.completedAt == null) continue;
      let each = cache.get(turn.id);
      if (!each) {
        each = sample(turn, items, ms(turn.completedAt));
        if (each) cache.set(turn.id, each);
      }
      if (each) samples.push({ ...each, id: turn.id });
    }
    const screen = streaming();
    const live = helper() ?? screen;
    if (running) {
      request(running, items);
      if (live !== null) return show(live, true, `${running.id}:live`, 1000);
      if (requests.samples.length)
        return show(pooled(requests.samples), true, `${running.id}:${requests.at}`);
    }
    if (samples.length) return show(pooled(samples), samples.at(-1).estimated, samples.at(-1).id);
    // Nothing measured in this thread yet: never carry another thread's figure.
    if (turns?.length) rate = null;
  }

  function label(node, value, title) {
    const text = node.querySelector("[data-value]");
    if (text.textContent !== value) text.textContent = value;
    node.title = title;
  }

  function drawSpeed(node) {
    node.querySelector("i").parentElement.style.transition = "opacity .6s";
    node.querySelector("i").parentElement.style.opacity = Date.now() - readAt < 4000 ? "1" : "0.5";
    const top = Math.max(...history);
    node.querySelectorAll("i").forEach((bar, index) => {
      const share = top ? history[index] / top : 0;
      bar.style.height = `${Math.max(2, Math.round(share * 12))}px`;
      bar.style.background = share ? ACCENT : faint;
      bar.style.opacity = share ? String(0.35 + 0.65 * (index / (BARS - 1))) : "1";
          });
  }

  try {
    const saved = JSON.parse(localStorage.getItem(ID));
    if (saved?.rate > 0) ({ rate, history } = saved);
  } catch {}
  let path = location.href;
  const root = document.createElement("span");
  root.id = ID;
  root.style.cssText = "display:inline-flex;flex:none;align-items:center;gap:12px;margin-right:8px;white-space:nowrap;user-select:none";
  root.innerHTML = meter("speed", "tok/s", cells(BARS, "width:2px;height:2px;border-radius:1px;transition:height .18s ease-out"));

  // While the picker is away (sending, redrawing) stay put; never jump to another row.
  function place() {
    // Sit next to the model picker, wherever this layout draws it.
    let anchor = [...document.querySelectorAll("[data-chat-provider-model-picker]")].find(
      (node) => node.getClientRects().length && !node.closest("[inert]"),
    );
    while (anchor && anchor.parentElement.children.length - (document.getElementById(ID)?.parentElement === anchor.parentElement) === 1) anchor = anchor.parentElement;
    if (anchor && anchor !== root && root.nextElementSibling !== anchor && !anchor.contains(root)) anchor.before(root);
    return anchor;
  }
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });

  setInterval(() => {
    const anchor = place();
    if (!root.isConnected) return;
    if (location.href !== path) {
      path = location.href;
    }
    measure(window.__claveTurns, window.__claveItems);
    if (rate !== null) localStorage.setItem(ID, JSON.stringify({ rate, history }));
    // Borrow the neighbouring control's type, so it follows the theme and interface size.
    const peer = anchor && (anchor.matches("button") ? anchor : anchor.querySelector("button"));
    if (peer) {
      const style = getComputedStyle(peer);
      for (const key of ["fontFamily", "fontSize", "fontWeight", "letterSpacing", "lineHeight", "color"])
        root.style[key] = style[key];
    }
    const speed = root.querySelector('[data-m="speed"]');
    drawSpeed(speed);
    label(
      speed,
      rate === null ? "–" : `${estimated ? "~" : ""}${rate < 10 ? rate.toFixed(1) : Math.round(rate)}`,
      "Output tokens per second, tool time left out",
    );
  }, 200);
})();
