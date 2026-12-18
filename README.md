# Ensemble JS · 可视化 + Insert Agent

说出你想听的音乐，让 Agent 写谱，用代码调用 479 个音色逐音演奏。你可以边听边看琴键、吉他指板或人声音高线，再让 Agent 调整某个声部的力度、停顿和速度。核心引擎可独立运行，支持导出立体声 WAV 和多轨 MIDI。

### 用 Astra 6.3 试一首

按照下方步骤克隆仓库，在能读写本地文件、运行 Node.js 的编程 Agent 中打开项目。如果你的客户端提供 Astra 6.3，选中它，发出这段指令即可试用。

> 用这个项目写一段 45 秒的原创爵士乐，像深夜最后一班渡船。先让钢琴轻轻弹四小节，再让萨克斯进来，最后只剩低音提琴。参考 example.json 和 tool.json，保存为 my-song.json。运行 `node cli.mjs my-song.json my-song` 导出音频和 MIDI，再运行 `node server.mjs --score my-song.json`，打开终端显示的地址让我看演奏。

点播放，在进度条上方点乐器名就能切换声部，合奏会继续播放。九类视图按乐器家族切换，指板位置仅作示意。点「88 键」可把当前声部映射到键盘。点「＋人声」可同步播放自己的录音。内置人声音色可演奏元音，带歌词的演唱需另备音频。

这里的 Insert Agent 指上述调用方式。模型由你的客户端提供，仓库内没有绑定 Astra 的专用接口。已有乐谱需先转为项目的 JSON 格式。默认端口被占用时，可设置环境变量 `PORT` 后重新启动。

An offline, headless instrument library for JavaScript and AI agents. Write a score, render audio, export MIDI, or watch the notes fall onto an interactive keyboard. The included original demo **Last Ferry** features piano, tenor sax, violin, nylon guitar, acoustic bass, strings and brush drums.

## Run locally · 本地运行

Use Node.js 22+. No install, cloud service, API key or system MIDI device required.

```sh
git clone https://github.com/NO6KIKO/ensemble-js.git
cd ensemble-js
node server.mjs
```

Open [the local player](http://127.0.0.1:18137/). Click 乐器库 to search, audition or play the keys. Choose a target track and click 替换声部 to render a new arrangement. Select the song again after a page refresh to restore the original. The + button reads a JSON score locally. The web server listens on loopback only. To attach your own playlist, run `node server.mjs --playlist /path/to/playlist.json` with an array of objects containing title, by and score. This exposes that playlist to local clients while the server is running.

```sh
node cli.mjs                     # ferry.wav + ferry.mid
node cli.mjs example.json sketch # sketch.wav + sketch.mid
node test.mjs                    # preset selection, sound, WAV and MIDI
```

## Make music · 代码演奏

```js
import {loadBank,render,wav,midi} from './ensemble.mjs'
import {writeFileSync} from 'node:fs'

const score = {bpm:84,tracks:[
  {instrument:'古筝',notes:[[0,'D3',2,73],[0.5,'A3',1,68],[1,'F#4',1.8,81]]},
  {instrument:'Erhu',notes:[[1.5,'A4',1,80],[2.5,'F#4',2,72]],bend:[[1.5,-0.15],[1.62,0]]}
]}
writeFileSync('duet.wav',wav(await render(score,await loadBank())))
writeFileSync('duet.mid',midi(score))
```

- Each event is [beat, note or chord, duration in beats, velocity]. Beats start at zero. One beat equals one quarter note. C4 = MIDI 60. Velocity is 1–127.
- Track controls include volume, pan, reverb, chorus, cc arrays [beat, controller, value] and bend arrays [beat, semitones] within ±2. Use CC 11 for expression, 64 for sustain and 74 for brightness. The tempo map takes [beat, BPM] changes after beat 0.
- Up to 15 pitched tracks and one shared drum kit. Drum notes include 36 kick, 38 snare and 42 closed hi-hat. Avoid overlapping identical keys on one track. MIDI exported with expansion presets needs the corresponding SoundFonts for faithful playback.
- [tool.json](tool.json) is a generic JSON Schema tool description for model integrations. Let your model propose a score and call `perform_score(score, await loadBank())` from [tool.mjs](tool.mjs) in your own host. It returns audio and sequence bytes. No model is bundled. Adapt the schema for providers without tuple support.
- Render only trusted, size-limited scores in your own app. The local playground is not a multi-user service.

## Sounds · 音色

479 presets include variations, sound effects and 13 kits. The 274 GeneralUser GS presets are joined by 92 sampled presets from 354 CC0 recordings and 113 synthesized instruments. These include erhu, grand and upright pianos, gongs, harps, world percussion and modeled Chinese instruments. Synthesized presets approximate their namesakes. Inspect `instruments` from [ensemble.mjs](ensemble.mjs) for English names, Chinese labels, group, source and bank numbers. Only required expansion banks are loaded when rendering a score.

## License

Original project code and demo are [MIT](LICENSE). SoundFonts and bundled dependencies have [separate terms and credits](THIRD_PARTY.md). See [building the banks](build/README.md).
