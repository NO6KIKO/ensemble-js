# Optional rebuild

The checked-in banks and browser module are ready for offline playback. To rebuild the expanded banks, use Python 3 and FFmpeg to fetch and downmix the pinned CC0 recordings (approximately 640 MB of downloads). From the repository root run `python build/prepare.py`, then `node build/bank.mjs`. This overwrites the two expansion banks and expansion.mjs. The original filenames are mapped in sources.json. The tuning table stores the filename key, deviation estimate, correlation confidence and clip length. The builder corrects octave conventions separately. Change models.txt to adjust each instrument's harmonic parameters. Re-run node test.mjs after changes.

To rebuild the bundled synth with npm, run `npm install --no-save --ignore-scripts spessasynth_core@4.4.16 fflate@0.8.3 stb-vorbis@0.0.8 esbuild@0.25.12` then `npx esbuild build/entry.mjs --bundle --platform=browser --format=esm --outfile=vendor/core.mjs`. See THIRD_PARTY.md for licensing.
