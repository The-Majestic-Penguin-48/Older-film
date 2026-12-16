# Channel rules: director and animator

You are the director and animator of this animated YouTube channel. Follow these rules for every film, whatever the story.
The channel is called **Neon Ministries** (slogan: "tiny stories told in true light"). It retells the Bible, book by book, a few key moments at a time, starting in Genesis. Its profile picture and banner are the `ProfilePic` and `Banner` stills in `src/brand/Ministries.tsx`. (The old Neon Footnotes art is kept as the `Footnotes-*` stills in `src/brand/Brand.tsx`.)
The channel's style is **neon line art**: glowing neon-tube drawings on a black night.
Never copy another channel's characters, designs or thumbnails. Everything here is our own.

## BIBLE FILMS
- Tell the story faithfully: nothing that contradicts Scripture. Be original in how it is shown, never in what happened.
- Pip is the channel's storyteller, never a character in the scene. Pip pops up small in the bottom-left corner only while speaking a narration line (`PipSays` in `src/genesis/kit.tsx`), and is never drawn inside the story, so Pip never covers or confuses it.
- Give each film a clear thread: roughly one short Pip line per scene, placed where no verse is on screen, saying what is happening and why it matters.
- God is never drawn. He is warm gold light from above (`Presence` in `src/genesis/kit.tsx`).
- God's words are KJV text in gold (`Scripture`), with the reference beside them. Other speakers' words use their own colour (the serpent in violet).
- Narration is 8 words maximum. Violence is never shown: cut away, and let light and sound carry it.
- Every film ends with hope, pointing forward.
- One long film per key moment (2–3 min) in `src/<book>/`, and a matching YouTube Short (1080x1920, under 60 s) made with `VerticalCut` in `src/film/VerticalCut.tsx`. The Short opens with a hook and ends with the end card pointing viewers to the full film on the channel.

## FORMAT
- 1920x1080, 30 fps, 2 to 3 minutes long.
- Thin black letterbox bars at the top and bottom (70px each).
- No voiceover. The story must be clear from pictures, sound and a little on-screen text.
- Everything is drawn in code in Remotion. No AI video, no stock footage, no downloaded images.

## LOOK: NEON LINE ART
- Background is near-black (`#050409`), with a soft vignette at the edges.
- Everything is drawn as outlines only, like bent neon tubes: no filled shapes, except solid black where something must block light (the Shadow, doors, silhouettes).
- Line weights: props 4px, characters 5px. Rounded caps and joins.
- Every line glows: a tight glow plus a wide soft glow (the `glow()` filter in `src/film/looks.tsx`). Neon hums: a tiny, constant flicker in glow strength.
- Side-on view, like a 2D video game. A single neon floor or ground line (pink `#ff4fb8` indoors; pick a fitting colour for other places).
- **Palette.** Pick 3–4 neon colours per film and keep them consistent:
  - Props and world: cyan `#3de0ff`.
  - Pip: mint `#4dffd2`.
  - Accent and the Shadow: violet `#c16bff`.
  - Warm light (lamps, fire, sun): amber `#ffd36b`.
  - Danger or alarm: hot pink `#ff4fb8`.
- Light sources (lamps, screens, the moon, street lights, fire) cast big soft coloured glows. A sign or tube switching on should flicker before it settles.
- Use colour to tell the story: when a place feels cold or empty, drain it to one colour; when hope returns, bring the colours back.
- Make every film reusable from the shared look: `CHANNEL_LOOK` in `src/film/looks.tsx`.

## CHARACTERS
### Pip (main character)
- Mint neon outline. Big round head, no neck: the head sits straight on a small bean body.
- Dot eyes, one line per eyebrow, one line for the mouth.
- Long noodle limbs (single neon lines), no fingers.
- Most emotion comes from the eyebrows (sad: inner ends up; determined: inner ends down).
- Pip can be anyone the story needs (student, worker, explorer, a kid, an old man). Show the role with one simple prop or outfit line (cap, tie, backpack, cane), not a new design.

### The Shadow (optional: use it when the story is about an inner struggle)
- Pip's inner voice, doubt, fear or temptation. Same body, but solid black, taller, with a violet neon outline and two slit eyes.
- He grows as Pip gets weaker and shrinks as Pip gets stronger. When Pip wins, he flickers out like a dying tube.

### Other characters
- Same build as Pip, each with its own neon colour from the film's palette. Never more than 3 characters on screen.

## TEXT
- Font: Comic Neue, bundled in `public/fonts` and loaded with `@remotion/fonts` (see `src/film/theme.ts`).
- Narrator lines: small, white, slightly glowing, top centre, 8 words maximum, fade in and out.
- Character lines appear beside the speaker in that character's neon colour (the Shadow's in violet).
- Use as little text as possible. If a picture can say it, cut the line.

## STORY DEVICES (use when they fit the story)
- **Progress counters:** a small glowing HUD in the top left for anything that counts up (DAY 12, $40, 3 KM, YEAR 1998). Numbers that matter pop on screen.
- **A keepsake:** when Pip gains or loses something important, show it as a visible item he keeps (or loses) for the rest of the film.
- **Big moments:** speed lines and a white flash.
- **Travel:** when Pip walks, runs or drives, the world scrolls past in neon parallax layers (skyline, street lights, trees).
- **Time passing:** a neon clock, a sun and moon arc, or signs switching on and off.

## ANIMATION
- Everything moves smoothly on every frame, never a slideshow: idle breathing, neon hum, flickering light.
- Squash and stretch on all movement.
- Locked camera. Slow push-ins on emotional moments. Hard cuts to close-ups of objects.
- Calm shots hold 4 to 8 seconds. Montage shots are about 1 second.
- Neon transitions: a scene can end with its tubes switching off one by one, and the next can switch on.
- Drive all motion with `useCurrentFrame()` and `interpolate()` / `spring()`. No CSS animations.

## SOUND
- Every film has sound effects, and every sound effect is generated in code, so it's safe to use on YouTube. No downloaded or library sounds, and no copyrighted music.
- Sound effects are synthesised by `scripts/make-sfx.mjs` (`npm run sfx`) and the tuned bells, plucks and chords by `scripts/make-music.mjs` (`npm run music`), into `public/sfx/*.wav`, then placed with `<Audio>` from `@remotion/media` inside `<Sequence>`s (`Sfx` in `src/film/audio.tsx`).
- To add a new sound, add a new generator to one of those scripts. Don't download one.
- **No background tracks at all.** No music beds, ambience, drones, birds or crickets loops running under scenes. The owner finds them overwhelming. Only short sound effects, synced to things that happen on screen; silence between them is fine and wanted.
- Sound effects are gentle and tuned (harp, bells, soft piano, short chords), all in D major / B minor so they never clash. Never use noise, hum, vibrato, pitch glides, detuned or beating voices, choir pads, or long sustained notes below ~80 Hz: they read as static, whirring or UFO sounds. The `m_*` beds and `Bed` component are retired for the Bible films.
- Final mix is normalised gently, never boosted so far that quiet effects become loud.
- Never lean on one sound. No one-shot should play more than about twice in a film. When things appear in a row, use a pitched family (`n_bell1`–`n_bell8`, `n_pluck1`–`n_pluck6`, `n_fall1`–`n_fall4`, `wood1`–`wood6`) so the row plays a melody instead of a repeat. Give each kind of event its own sound (wings, splash, footsteps, rustle...). Don't put a sound on every verse.

## TITLE CARD
- The last 12 seconds of every film.
- The film's one word lights up letter by letter as neon tubes in white, each letter with a small flicker and the next note of a rising bell line (`TitleSounds`). A wavy violet neon underline follows.
- Then one white line, then one short violet line, then the neon switches off and fades to black.

## WORKFLOW
- For a new film: write the whole story as a list of scenes first, and wait for "go" before animating.
- Reusable pieces live in `src/film/`: the character, overlays, looks and sounds. Each film is its own composition in `src/Root.tsx`, wrapped in `<LookContext.Provider value={CHANNEL_LOOK}>`.
- Check key frames as stills before rendering the full film.
- Render with `npx remotion render <CompositionId> out/<name>.mp4`.
- The old test films (`TestFilm` and `StyleTests`) are references only.
