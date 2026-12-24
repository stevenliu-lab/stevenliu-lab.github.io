(function () {
  function htmlEscape(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  async function loadPosts() {
    const res = await fetch("posts.json");
    if (!res.ok) throw new Error("無法載入文章索引");
    return await res.json();
  }

  function renderList(posts) {
    const list = document.getElementById("post-list");
    if (!list) return;
    list.innerHTML = posts
      .map(
        (p) =>
          `<li>` +
          `<a href="post.html?p=${encodeURIComponent(p.slug)}">${htmlEscape(
            p.title
          )}</a>` +
          `<p>${htmlEscape(p.desc)}</p>` +
          `<small>${htmlEscape(p.date)}</small>` +
          `</li>`
      )
      .join("");
  }

  function renderPost(posts) {
    const params = new URLSearchParams(location.search);
    const slug = params.get("p");
    const titleEl = document.getElementById("post-title");
    const dateEl = document.getElementById("post-date");
    const contentEl = document.getElementById("post-content");

    if (!slug) {
      if (titleEl) titleEl.textContent = "沒有指定文章";
      if (contentEl) contentEl.textContent = "請從文章列表選擇一篇閱讀。";
      return;
    }

    const post = posts.find((p) => p.slug === slug);
    if (!post) {
      if (titleEl) titleEl.textContent = "文章不存在";
      if (contentEl) contentEl.textContent = "找不到指定的文章。";
      return;
    }

    if (titleEl) titleEl.textContent = post.title;
    if (dateEl) dateEl.textContent = post.date;

    fetch(`posts/${slug}.md`)
      .then(async (res) => {
        if (!res.ok) throw new Error("文章載入失敗");
        return await res.text();
      })
      .then((md) => {
        if (typeof marked !== "undefined") {
          contentEl.innerHTML = marked.parse(md);
        } else {
          contentEl.textContent =
            "Markdown 渲染失敗，以下為原文：\n\n" + md;
        }
      })
      .catch((err) => {
        contentEl.textContent = "載入文章時發生錯誤：" + err.message;
      });
  }

  (async function init() {
    try {
      const posts = await loadPosts();
      if (document.getElementById("post-list")) {
        renderList(posts);
      } else {
        renderPost(posts);
      }
    } catch (err) {
      const list = document.getElementById("post-list");
      if (list) list.textContent = "載入文章列表失敗：" + err.message;
    }
  })();
})();
