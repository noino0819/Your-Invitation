# Decisions — 예식장 가는 길 (Quest 2 street strip)

- **Deliverable:** loop — a seamless 16 s background GIF (25 fps, lossless, 1×) + its first frame PNG, and three sprites of the couple
  (stand PNG, walk GIF, shadow PNG) for assets/road/. The page slides the couple over the background with CSS.
- **Budget:** 75 min (the caller's). First lit version by min 30, look rounds to min 60, capture after.
- **Frame:** 184×120, locked camera, one view. The smallest thing that must read is the station sign's two line discs (5 px, 4 % of
  the short side) and a door no lower than the couple's knees (≥ 16 px; the couple is H 60, half the frame). Shown at 2 CSS px per art px.
- **Input:** words only (the caller's brief) + the user's rejection of the flat unlit version (art/home/road.js: content and stops only)
  + the skill gallery (glasshouse-afternoon, clocktower-interior-dusk) as the quality target: planes in haze, computed key with clean
  cast shadows, reflecting glass, modelled foliage, living motion; no speckle, no dither, shadows as large clean shapes.
  Subject: one late-spring afternoon (2027-05-29, 2:30 pm) on the walk Sindorim station exit → D-Cube City mall → the tower's lift door → the 41F hall at its top.
- **Planes:** sky (L 88–94, the lightest; base #e1eecc, 3 large bands + 3 lit clouds) · far skyline (L 78–86, haze 0.6, 2 tones, no joints) ·
  mid blocks, a hedge and park crowns (L 62–80, haze 0.3, 2–3 tones) · play (L 22–92: station, mall, tower, trees, pavement, road; holds the darkest
  dark = the stairwell and the lightest light = the 41F band). No near plane: the couple sprite is the page's foreground.
- **Shapes (px of 184×120; ground line y 92, feet row y 107), as built:** sky in three ruled bands (0–9, 9–20, 20–96) with three lobed clouds ·
  far skyline: ten two-face blocks y 5–29 on a base at y 29 · mid: five two-face blocks y 29–37, a hedge from y 74 and six park crowns y 41–76 ·
  station canopy 3,58,42,34 (glass box, roof, posts), the stair opening 10,68,28,24 with treads in perspective between two wall faces and a
  handrail, a sign 39,32,16,14 on a pole · mall three storeys 69,28,43,64: cap, shaded side face, a red mark, two glass bands, awning 76,70,26,6,
  doors 78,76,22,16, two shop windows · tower 132,10,46,82: cap, the lit 41F band 132,13,46,7 with mullions, a lift shaft 142,21,5,49, a stone
  podium 132,70,46,22 with the lift lobby 137,74,15,18, a flag on a pole at x 165 · 2 street trees in the gaps between the fronts (x 58, 122;
  crown, tuft and lobe, one recipe mirrored; in front of a wall their crowns split its shadow into lines, so the third tree went) ·
  apron 0,92,184,4 · tactile strip 0,96,184,2 · pavement 0,98,184,14 · kerb 0,112,184,3 · road 0,115,184,5 with lane dashes.
  Edges: built things ruled; crowns round; clouds lobed.
- **Forms:** tower round (cylinder, panels follow the form) · mall flat front with piers, glass bands leaning 16° to the sky, doorway set back
  under a pitched ridged awning · station roof a pitched plane, stairs a plane ridged in steps, side walls yawed ±60° · crowns spheres ·
  trunks cylinders · pavement pitched 55° with round courses, kerb 20°, road 72° · far and mid blocks: a lit front and a shaded side each.
- **Materials:** glass (panels 5–6 px, the tower's panes mirror the sky, the skyline and the park) · stone cladding (panels 6–9 px) ·
  paving (panels 7 px) · asphalt (plain, lane dashes) · foliage (3–4 tones by form) · steel (plain dark) · awning cloth (red, ridged) ·
  warm lit panes (the 41F band, emissive 90; the only light source besides the key). 2–4 tones per face.
  Casters: station, mall, tower. Trees, sign and the ground cast nothing; shadows land on the ground.
- **Light:** key from the upper left, in front (azimuth 124°, elevation 50°, warm white #fff1d6 × 1.15) = the people rig's KEY [-0.55, -0.83];
  fill near 0.42 / far 0.6; haze #dde9cc from 0.15 to 0.6; cast shadows short, to the lower right, three whole parallelograms on the apron
  and the pavement's back rows (the walking row y 104–110 stays lit and clear). No lamps: their pools snapped into rings. No bloom halo, no dither.
- **Motion:** loop 16 s (400 frames at 25 fps), every step held on whole frames. sky: three clouds drift right 1 px every 2 frames on a 200 px lap ·
  far: two birds cross 1 px a frame behind the fronts, wings 6 frames up, 6 down · mid: the park crowns warp in the wind · play: the two
  street trees warp in the same wind, pinned at the trunk; the flag is wave cloth, 16 waves a loop; the lift car climbs the shaft 1 px every
  3 frames, 50 px up, waits 2 s at the hall, comes down, waits 2 s at the lobby: one trip a loop. The pavement is still on purpose. The couple: walk 0.8 s per stride (20 frames), half a stride apart.
- **Palette:** sky/haze greens-creams · glass blue-greens · concrete and paving warm greys · asphalt · foliage · bark · steel · awning red ·
  warm lamp yellows · line 1 #0052A4 and line 2 #00A84D (the rare accents, the sign only) · the people's ramps. ≤ 256 with the lit mixes.
- **Anchor:** none
- **Regions to check:** tower (glass panels in bands, a lit and a shade side) · mall (stone frame, glass front, awning) · station (canopy,
  dark stairwell with treads, sign discs) · pavement (tile courses, lit, clear along y 100–112) · sky (bands near #e1eecc, clouds whole) · tree (a modelled mass, 3 tones).
- **Out of scope / banned:** tiny text, dither or noise texture, dapple, outlines, sprite sheets, people other than the couple, cars. No sound.
- **Added 2026-12-09 (the page's film-roll structure):** the pair holds a pose per stop (`couple.html?couple=station | mall | lift | hall`,
  front views only: the three-quarter head is the weakest view at H 60) and at the last stop stands in wedding clothes
  (`?couple=wed`: `createPerson`'s `wed`, its whites only in that sprite's palette so the other sprites export byte for byte as before).
  The flowers along the walk (`flowers.py` → `assets/road/flowers.png`) are drawn by hand, not rendered: a departure from "no pre-drawn
  bitmaps", taken because at 6–13 px a flower has one shade step and no cast shadow to compute.
- **Added 2026-12-09 (the last stop's ending):** after the change of clothes the two turn to each other and smile, and only then the
  last print comes out (`?couple=gaze` → `couple-gaze.png`). The one pose that is not a front view: 0.4 rad from the profile
  (the walk's clean profile head; from 0.6 the shaded cheek muddies her face), each 2 px further from the middle, feet together.
  The veil got its own turned shapes (`people.js` `DO.veil`): the front shape wrapped round her face in profile.
- **Added 2026-12-09 (larger flowers, smiles):** the flowers were too small to notice at the page's 2 CSS px per art px, so the sheet
  was redrawn (`flowers.py`): 15×24 px cells, blossoms of 5 → 7 → 9 → 13 px along the walk (they were 3 → 5 → 7), five frames (a half-open
  frame before the bloom), three tones per petal with the shade away from the key, and a dash of the pair's own shadow colour on the
  ground. The front row moved from the kerb (row 114) to the road's edge (118) so a 13 px blossom covers the soles, not the shins.
  The pair smiles: `people.js` draws the mouth's corners up at every size, and `rig.grin` (set for every standing pose in `couple.js`)
  opens it to show teeth, because a closed smile on a 17 px face is 5 px of pink.
- **Poses per stop redone 2026-12-09 (the three read as one pose: an arm up):** station = 만세, every arm up · mall = both down on
  their heels, chin on a fist · lift = he points straight up (an index finger on the fist, `point`), she holds his arm, both look up
  (`nod`). `POSES` takes `crouch`, `nod`, `point` beside the hands; hand targets ride down with a crouch. Feet stay on the floor row
  (export.py checks it), so no jump. Only `couple-station|mall|lift.png` were written, by export.py's own pose step.
