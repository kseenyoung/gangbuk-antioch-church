async function loadNewsList() {
  const list = document.querySelector("#news-list");
  const sort = document.querySelector("#news-sort");
  const config = window.SITE_CONFIG ?? {};
  let posts = [];
  function render() {
    list.replaceChildren();
    const rows = [...posts].sort((a, b) => (sort.value === "old" ? 1 : -1) * (Date.parse(a.published_at) - Date.parse(b.published_at)));
    if (!rows.length) list.textContent = "등록된 교회 소식이 없습니다.";
    rows.forEach(post => {
      const card = document.createElement("article");
      card.className = "news-card";
      if (/^https?:\/\//i.test(post.image_url || "")) {
        const image = document.createElement("img");
        image.src = post.image_url;
        image.alt = "";
        card.append(image);
      }
      const date = document.createElement("p");
      date.className = "news-meta";
      date.textContent = new Date(post.published_at).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" });
      const title = document.createElement("h2");
      title.textContent = post.title;
      const summary = document.createElement("p");
      summary.textContent = post.summary;
      card.append(date, title, summary);
      list.append(card);
    });
  }
  sort.addEventListener("change", render);
  try {
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const { data, error } = await createClient(config.supabaseUrl, config.supabaseKey)
      .from("news_posts").select("title,summary,image_url,published_at").eq("is_published", true).order("published_at", { ascending: false });
    if (error) throw error;
    posts = data ?? [];
    render();
  } catch {
    list.textContent = "교회 소식을 불러오지 못했습니다.";
  }
}
loadNewsList();
