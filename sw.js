const API = "https://job-api.huliyay4.workers.dev";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(clients.claim()));
self.addEventListener("fetch", () => {});

self.addEventListener("push", (e) => {
  e.waitUntil((async () => {
    let items = [];
    try {
      const sub = await self.registration.pushManager.getSubscription();
      if (sub) {
        const r = await fetch(API + "/pending", { method: "POST",
          headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) });
        items = await r.json();
      }
    } catch (err) {}
    if (!items.length) items = [{ title: "አዲስ የስራ ማስታወቂያ ገብቷል", link: "./" }];
    if (items.length === 1) {
      return self.registration.showNotification("ስራ ፈላጊ", { body: items[0].title,
        icon: "icon-192.png", badge: "icon-192.png", data: items[0].link, tag: "job" });
    }
    return self.registration.showNotification(items.length + " አዲስ የስራ ማስታወቂያዎች", {
      body: items.slice(0, 3).map(i => "• " + i.title).join("\n"),
      icon: "icon-192.png", badge: "icon-192.png", data: "./", tag: "job" });
  })());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const target = e.notification.data || "./";
  e.waitUntil(clients.openWindow(target));
});
