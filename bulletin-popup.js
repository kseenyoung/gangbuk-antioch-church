const bulletinPopup = document.querySelector("#bulletin-popup");
const hideBulletinToday = document.querySelector("#bulletin-hide-today");
const bulletinPreferenceKey = "church-bulletin-hidden-date";

function koreaDate() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
  }).format(new Date());
}

function bulletinDayNumber(date) {
  return Date.parse(`${date}T00:00:00Z`) / 86400000;
}

async function openNearestBulletin() {
  const today = koreaDate();
  try {
    if (localStorage.getItem(bulletinPreferenceKey) === today) return;
  } catch {}
  const config = window.SITE_CONFIG ?? {};
  if (!config.supabaseUrl || !config.supabaseKey) return;
  try {
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const client = createClient(config.supabaseUrl, config.supabaseKey);
    const { data, error } = await client.from("bulletins")
      .select("worship_date,worship_type,prayer_elder,scripture,sermon_title,preacher,offering_prayer")
      .eq("is_published", true).not("worship_date", "is", null);
    if (error) throw error;
    const todayNumber = bulletinDayNumber(today);
    const candidates = (data ?? []).filter((item) =>
      item.worship_date && item.worship_type && Number.isFinite(bulletinDayNumber(item.worship_date))
    ).sort((a, b) => {
      const aDay = bulletinDayNumber(a.worship_date);
      const bDay = bulletinDayNumber(b.worship_date);
      return Math.abs(aDay - todayNumber) - Math.abs(bDay - todayNumber) || bDay - aDay;
    });
    const item = candidates[0];
    if (!item || !bulletinPopup?.showModal) return;
    document.querySelector("#bulletin-popup-title").textContent = item.worship_type;
    document.querySelector("#bulletin-popup-date").textContent = new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric", weekday: "long"
    }).format(new Date(`${item.worship_date}T12:00:00+09:00`));
    const details = document.querySelector("#bulletin-popup-details");
    const rows = [
      ["설교 제목", item.sermon_title], ["성경 말씀", item.scripture],
      ["설교 목사님", item.preacher], ["안수기도자", item.prayer_elder],
      ["봉헌기도자", item.offering_prayer],
      ["예배 시간", "10:50 - 11:00 찬양 · 11:00 - 12:30 본예배"]
    ];
    details.replaceChildren();
    rows.forEach(([label, value]) => {
      if (!value?.trim()) return;
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      row.append(term, description);
      details.append(row);
    });
    bulletinPopup.showModal();
  } catch (error) {
    console.warn("주보 팝업을 불러오지 못했습니다.", error);
  }
}

document.querySelector("#bulletin-popup-close")?.addEventListener("click", () => bulletinPopup.close());
bulletinPopup?.addEventListener("close", () => {
  if (!hideBulletinToday.checked) return;
  try { localStorage.setItem(bulletinPreferenceKey, koreaDate()); } catch {}
});
openNearestBulletin();
