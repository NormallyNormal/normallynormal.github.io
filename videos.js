const videos = document.querySelector("#videos");
const grid = videos.querySelector(".video-grid");
const localFile = location.protocol === "file:";

function youtubeId(line) {
    if (!line || line.startsWith("#")) return;

    let url;
    try {
        url = new URL(/^https?:\/\//i.test(line) ? line : "https://" + line);
    } catch {
        return;
    }

    const host = url.hostname.replace(/^www\./, "");
    const path = url.pathname.replace(/\/$/, "");
    let id;
    if (host === "youtu.be") {
        id = path.slice(1);
    } else if (["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"].includes(host)) {
        id = path === "/watch"
            ? url.searchParams.get("v")
            : path.match(/^\/(?:shorts|embed|live)\/([^/]+)$/)?.[1];
    }

    if (id && /^[\w-]{11}$/.test(id)) return id;
}

function loadMeta(id, titleEl, authorEl, thumbBtn) {
    fetch("https://www.youtube.com/oembed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id) + "&format=json")
        .then(response => (response.ok ? response.json() : null))
        .then(data => {
            if (!data) return;
            if (data.title) {
                titleEl.textContent = data.title;
                thumbBtn.setAttribute("aria-label", "Play " + data.title);
            }
            if (data.author_name) authorEl.textContent = data.author_name;
        })
        .catch(() => {});
}

const metaObserver = !localFile && "IntersectionObserver" in window
    ? new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            metaObserver.unobserve(entry.target);
            entry.target._loadMeta?.();
        }
    }, { rootMargin: "300px" })
    : null;

function renderVideos(text) {
    const ids = new Set(text.split(/\r?\n/).map(line => youtubeId(line.trim())).filter(Boolean).reverse());
    grid.replaceChildren();
    videos.hidden = !localFile && ids.size === 0;

    for (const id of ids) {
        const item = document.createElement("div");

        if (localFile) {
            // Local files have no web origin for the YouTube player.
            const link = document.createElement("a");
            link.href = "https://www.youtube.com/watch?v=" + id;
            link.target = "_blank";
            link.rel = "noreferrer";
            link.textContent = "Watch on YouTube";

            const thumbnail = document.createElement("img");
            thumbnail.alt = "";
            thumbnail.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
            link.prepend(thumbnail);
            item.append(link);
        } else {
            item.className = "video-card";

            const thumbBtn = document.createElement("button");
            thumbBtn.type = "button";
            thumbBtn.className = "video-thumb";
            thumbBtn.setAttribute("aria-label", "Play video");

            const thumbnail = document.createElement("img");
            thumbnail.alt = "";
            thumbnail.loading = "lazy";
            thumbnail.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
            thumbBtn.append(thumbnail);

            const meta = document.createElement("div");
            meta.className = "video-meta";

            const title = document.createElement("a");
            title.className = "video-title";
            title.href = "https://www.youtube.com/watch?v=" + id;
            title.target = "_blank";
            title.rel = "noreferrer";

            const author = document.createElement("div");
            author.className = "video-author";

            meta.append(title, author);

            thumbBtn.addEventListener("click", () => {
                const player = document.createElement("iframe");
                player.title = title.textContent || "YouTube video";
                player.allowFullscreen = true;
                player.allow = "autoplay; encrypted-media; picture-in-picture";
                player.referrerPolicy = "strict-origin-when-cross-origin";
                player.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1";
                thumbBtn.replaceWith(player);
            });

            item.append(thumbBtn, meta);

            if (metaObserver) {
                item._loadMeta = () => loadMeta(id, title, author, thumbBtn);
                metaObserver.observe(item);
            } else {
                loadMeta(id, title, author, thumbBtn);
            }
        }

        grid.append(item);
    }
}

if (localFile) {
    // Browsers block fetch() for neighboring files when opening index.html directly.
    const preview = document.querySelector("#local-preview");
    videos.hidden = preview.hidden = false;
    preview.querySelector("input").addEventListener("change", async event => {
        const file = event.target.files[0];
        if (file) renderVideos(await file.text());
    });
} else {
    fetch("videos.txt", { cache: "no-cache" })
        .then(response => {
            if (!response.ok) throw new Error("videos.txt returned " + response.status);
            return response.text();
        })
        .then(renderVideos)
        .catch(error => console.warn("Could not load videos", error));
}
