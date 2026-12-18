# Ensemble JS

Write music in plain language with a coding agent, then watch each instrument play. Ensemble JS turns a JSON score into stereo WAV and multitrack MIDI. Its JavaScript engine runs headlessly, and the optional browser player shows the performance across nine instrument views.

**479 presets · 9 views · Local rendering · Node.js 22+**

## Play the demo

Clone the repository and start the local player. The sound banks and playback engine are included.

```sh
git clone https://github.com/NO6KIKO/ensemble-js.git
cd ensemble-js
node server.mjs
```

Open [the player](http://127.0.0.1:18137/) and press **Play**. **Last Ferry**, the original demo, brings together piano, tenor sax, violin, nylon guitar, acoustic bass, strings and brush drums. If the port is busy, set the `PORT` environment variable before starting the server.

## Insert Agent workflow with Astra 6.3

Open the repository in a coding agent that can edit local files and run Node.js. If your client offers Astra 6.3, select it and try this prompt.

> Write a 45-second original jazz piece for the last ferry home. Begin with four bars of quiet piano. Bring in a tenor sax, then let the acoustic bass play the final phrase alone. Use example.json and tool.json as guides. Save the score as my-song.json, run `node cli.mjs my-song.json my-song`, then start `node server.mjs --score my-song.json` and open the player at the address it prints.

You can refine a single phrase with a follow-up like “Keep the sax melody. Play the piano softer and hold the last chord for two more beats.” Ask the agent to save the updated score, then import it with **+** in the player.

Your coding client supplies the model. Ensemble JS needs no model API key or cloud service to render a score. To play existing sheet music, first transcribe it into the [JSON score format](example.json).

## Explore a performance

| Control | What it does |
| --- | --- |
| **Tracks** | Choose an instrument above the timeline to follow its notes while the whole ensemble plays. |
| **88 keys** | Show the current track on a piano keyboard. Click keys to try the selected sound. |
| **Instruments** | Search by name, filter by family and select a sound to preview it. Choose a target track and click **Replace sound** to render the same notes with a new preset. Drum kits can replace other drum kits. |
| **+** | Load a local JSON score up to 2 MB. |
| **+ Vocals** | Play a vocal recording alongside the music. Align the start of the recording with beat zero. |
| **Space** and **← / →** | Play or pause, or skip five seconds in either direction. |

The browser renders the score locally before playback and synchronizes the visuals to the audio clock. The nine views cover piano, fretboard, bowed strings, drums, vocal pitch, mallets, plucked strings, winds and pads. Finger positions are illustrative. Vocal presets sustain vowels. For sung words, supply a recording.

## Render without the player

```sh
node cli.mjs                     # ferry.wav and ferry.mid
node cli.mjs example.json sketch # sketch.wav and sketch.mid
node test.mjs                    # presets, views, audio and MIDI
```

## Write a score in JavaScript

```js
import {loadBank,render,wav,midi} from './ensemble.mjs'
import {writeFileSync} from 'node:fs'

const score = {bpm:84,tracks:[
  {instrument:'Guzheng',notes:[[0,'D3',2,73],[0.5,'A3',1,68],[1,'F#4',1.8,81]]},
  {instrument:'Erhu',notes:[[1.5,'A4',1,80],[2.5,'F#4',2,72]],bend:[[1.5,-0.15],[1.62,0]]}
]}
writeFileSync('duet.wav',wav(await render(score,await loadBank())))
writeFileSync('duet.mid',midi(score))
```

- Each event is [beat, note or chord, duration in beats, velocity]. Beats start at zero. One beat equals one quarter note. C4 = MIDI 60. Velocity is 1–127.
- Track controls include volume, pan, reverb, chorus, cc arrays [beat, controller, value] and bend arrays [beat, semitones] within ±2. Use CC 11 for expression, 64 for sustain and 74 for brightness. The tempo map takes [beat, BPM] changes after beat 0.
- Up to 15 pitched tracks and one shared drum kit. Drum notes include 36 kick, 38 snare and 42 closed hi-hat. Avoid overlapping identical keys on one track. MIDI exported with expansion presets needs the corresponding SoundFonts for faithful playback.
- [tool.json](tool.json) is a generic JSON Schema tool description for model integrations. Let your model propose a score and call `perform_score(score, await loadBank())` from [tool.mjs](tool.mjs) in your own host. It returns audio and sequence bytes. No model is bundled. Adapt the schema for providers without tuple support.
- Render only trusted, size-limited scores in your own app. The server binds to the local loopback address.

## Sounds

479 presets include variations, sound effects and 13 kits. The 274 GeneralUser GS presets are joined by 92 sampled presets from 354 CC0 recordings and 113 synthesized instruments. These include erhu, grand and upright pianos, gongs, harps, world percussion and modeled Chinese instruments. Synthesized presets approximate their namesakes. Inspect `instruments` from [ensemble.mjs](ensemble.mjs) for English names and families, Chinese search aliases, sources and bank numbers. Only required expansion banks are loaded when rendering a score.

## Use a local playlist

Run `node server.mjs --playlist playlist.json` with a JSON array of entries. Each entry supplies `title`, `by` and a `score` object. Add optional `lyrics` as an array of `[startSeconds, endSeconds, text]` rows. To use a pre-rendered mix for an entry, set its `recording` field to `"vocal.mp3"` and pass `--vocal path/to/mix.mp3`. The server makes the playlist and mix available to local clients while it runs. Changing an instrument renders the score again without the pre-recorded mix.

For multiple mixes, repeat the option in order. For example, `node server.mjs --playlist playlist.json --vocal first.mp3 --vocal second.mp3` makes the two mixes available as `vocal.mp3` and `vocal2.mp3`. Additional mixes use `vocal3.mp3`, `vocal4.mp3` and so on. Only specify files you want local clients to access.

## License

Original project code and demo are [MIT](LICENSE). SoundFonts and bundled dependencies have [separate terms and credits](THIRD_PARTY.md). See [building the banks](build/README.md).
