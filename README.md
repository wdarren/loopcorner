# LoopCorner

**[繁體中文](README.zh-TW.md) · English**　|　[User guide](docs/guide.md)　|　[Releases](https://github.com/wdarren/loopcorner/releases)

LoopCorner turns a YouTube video into a set of practice sections. Slow down a solo, set a count-in, then play the same bars until you are ready to move on. The interface supports English and Traditional Chinese.

## Try one phrase

1. Paste an embeddable YouTube link and press **Load video**.
2. Click the timeline, then press **A** at the start and **B** at the end. You can also drag across the time ruler.
3. Choose a speed and press **Play A/B**. Under **Loop settings**, turn on a four-beat count-in and leave **Pre-roll** off to start at A.
4. Press **Save section**, give it a name and add a practice note. Save more sections and use **Play all** to rehearse in order.

## Practice tools

| Tool | What you can do |
| --- | --- |
| A/B editor | Adjust either end independently, move the whole selection, preview an edge, zoom and undo. |
| Tempo | Choose an available YouTube speed from 25% to 150%, tap in time, set the downbeat and correct the grid in milliseconds. |
| Loop timing | Choose a silent gap between passes, a 2/4/8-beat count-in and up to two bars of original audio before A. |
| Library | Name, reorder and mark sections complete. Keep markers, per-section speed, repeat counts and notes. Export or import JSON. |
| Layout | Drag the divider on wide screens. Use full screen when playing along. Switch language without reloading the video. |

## Data and compatibility

The library is saved in the current browser profile for this site. **Export JSON before changing devices, domains or clearing site data.** To move from SlowJam on another site, open **我的曲庫 → 匯出 JSON** there, then **Library → Import JSON** here. Import replaces matching videos after confirmation and keeps unrelated songs. A same-site upgrade can read the previous SlowJam library.

Playback uses the YouTube IFrame Player. An internet connection and permission to embed the video are required. Available speeds and seek precision depend on the player. The timeline shows timing and beat guides. LoopCorner does not download or store the video. Backups contain video IDs, titles, timestamps, settings and personal notes. Keep them private.

## Run or deploy

The [web ZIP](https://github.com/wdarren/loopcorner/releases/download/v1.0.0/LoopCorner-v1.0.0-web.zip) contains a ready-to-serve site. Extract it to the root of a static host. If deploying from this repository, use **`public/`** as the output directory and leave the build command empty. Serve over HTTPS in production. No build or API key is required.

For a local preview with Python 3, run the following from the repository root and open **http://localhost:8080**.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory public
```

Run the tests with Node.js 20 or newer. No package installation is required.

```sh
npm test
```

The suite uses a simulated player and clock for deterministic timing tests. To verify streaming and audio on a device, check the [playback checklist](docs/guide.md#playback-checklist).

[Changelog](CHANGELOG.md) · [MIT license](LICENSE)
<!-- Cloudflare deployment check after reconnecting GitHub. -->
