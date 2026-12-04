(() => {
  const pages = new Map([
    ["/LoGo/", "home"],
    ["/LoGo/index.html", "home"],
    ["/LoGo/project-video.html", "video"],
  ]);
  const page = pages.get(location.pathname);
  if (location.origin !== "https://er1k99.github.io" || !page) return;

  function getDailyVisitor() {
    const day = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
    }).format(new Date());
    const key = "LoGo.daily-visitor";
    const [storedDay, visitor] = (localStorage.getItem(key) || "").split("|");
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (storedDay === day && uuid.test(visitor)) return visitor;
    const next = crypto.randomUUID();
    localStorage.setItem(key, day + "|" + next);
    return next;
  }

  async function record() {
    if (document.prerendering || document.visibilityState === "prerender") return;
    const noTracking = [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack]
      .some((setting) => setting === "1" || setting === 1 || setting === "yes");
    const recorded = Symbol.for("LoGo.pageview");
    if (navigator.globalPrivacyControl || noTracking || window[recorded]) return;
    window[recorded] = true;

    let visitor = "";
    try {
      // Serialize the first visit of the day across tabs when Web Locks is available.
      visitor = navigator.locks
        ? await navigator.locks.request("LoGo.daily-visitor", getDailyVisitor)
        : getDailyVisitor();
    } catch {
      // Browsers that block local storage still contribute a pageview.
    }

    await fetch("https://logo-visit-counts.nimble-lion-7406.chatgpt.site/visit", {
      method: "POST",
      mode: "cors",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      keepalive: true,
      body: new URLSearchParams({ page, visitor }),
    }).catch(() => {});
  }

  if (document.prerendering) {
    document.addEventListener("prerenderingchange", record, { once: true });
  } else if (document.visibilityState === "prerender") {
    document.addEventListener("visibilitychange", record);
  } else {
    record();
  }
})();
