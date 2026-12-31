# NormallyNormal

A static project index for GitHub Pages. Select a project to expand its image, description and link.

## Videos I like

Paste one YouTube video URL per line in [videos.txt](videos.txt). Save and publish the file along with the site. The grid shows videos in reverse order (last line first) and stays hidden until it contains a valid URL.

Watch links, youtu.be links, Shorts, live streams and embed links work. Blank lines, lines starting with `#`, invalid URLs and duplicate videos are ignored. The page uses the video ID only, so timestamps and playlists are dropped.

## Local preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory and open <http://127.0.0.1:8000/> to test the embedded players. Refresh after editing videos.txt.

If you open index.html directly, use the file picker under the projects to select videos.txt. This mode shows linked thumbnails instead of embedded players.
