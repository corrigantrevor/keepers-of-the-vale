# Keepers of the Vale

A fantasy exploration RPG that teaches high school chemistry ideas to grade school and middle school students. The player is the new Keeper of the Vale. The Muddle has shattered the Great Table of Elements, and the Keeper travels through seven lands, learns from each land's teacher, wins a hands-on challenge, and beats a riddle battle to open the road to the next land. In the end the Keeper restores the Table and faces the Muddle.

- **Play it:** the Cloudflare Pages address goes here once the site is set up (see Hosting below). Preview copy: https://claude.ai/artifact/J8JcgBWEihwMPeMvatQ9yv
- **Ages:** 8 to 14 (about grades 3 to 8). Reading is short and every line is read aloud.
- **Devices:** iPhone and iPad (Safari), and any desktop browser. Tap to walk, or use the arrow keys.
- **Length:** about 1 to 2 hours for a full playthrough.

## Learning objectives

Each land teaches one big idea. The teacher gives a short lesson, the challenge has the player use it, and the riddle battle at the land's gate checks it with multiple-choice questions that explain every answer.

### 1. Hearthmoor Village: Atoms (Smith Oona, Atom Forge)

Concepts: protons, neutrons and electrons; the nucleus; electron shells (2, then up to 8); atomic number; mass number; neutral atoms and ions.

After this land a player can:
- Name the three particles in an atom, their charges, and where each one sits.
- Use the atomic number to say which element an atom is.
- Build an atom of a given element and mass number with the right numbers of protons, neutrons and electrons.
- Work out mass number as protons plus neutrons.
- Explain that losing or gaining electrons makes an ion, and give its charge.

### 2. Whispering Woods: The Periodic Table (Sage Rowan, Table Restoration)

Concepts: ordering by atomic number; periods and groups; outer electrons and family behavior; alkali metals and noble gases; metals and nonmetals.

After this land a player can:
- Place the first 20 elements on the table by atomic number.
- Tell a period (row) from a group (column).
- Explain that elements in the same group act alike because they have the same number of outer electrons.
- Find the alkali metals, the noble gases, the metals and the nonmetals on the table.

### 3. Frostfall Lake: States of Matter (Ferryman Tull, Thermo Staff)

Concepts: particle models of solids, liquids and gases; temperature as particle motion; melting and boiling points; changes of state including sublimation.

After this land a player can:
- Describe how particles are arranged and move in a solid, a liquid and a gas.
- Explain that heating makes particles move faster, and predict the state of a substance at a given temperature from its melting and boiling points.
- Give water's melting and boiling points at sea level.
- Name the changes of state: melting, freezing, boiling, condensing and sublimation.

### 4. Glimmer Caves: Chemical Bonds (Gemcutter Ziva, Bond Builder)

Concepts: why atoms bond (full outer shells); covalent bonds and bond counts for H, O, N and C; ionic bonds between metals and nonmetals; charges that balance to zero; double bonds.

After this land a player can:
- Explain that atoms bond to fill their outer shell.
- Build simple molecules such as H₂O, NH₃, CH₄ and CO₂ using the right number of bonds per atom.
- Tell a covalent bond (shared electrons) from an ionic bond (electrons given from a metal to a nonmetal).
- Write the formula of a simple ionic compound by balancing the charges, such as NaCl, MgO and CaCl₂.

### 5. Ember Peak: Chemical Reactions (Forgemaster Brann, Equation Forge)

Concepts: reactants and products; conservation of mass; subscripts versus coefficients; balancing equations with the smallest whole numbers.

After this land a player can:
- Read a chemical equation as reactants making products.
- Explain that atoms are rearranged, never created or destroyed.
- Count the atoms in a formula, and tell what a subscript and a coefficient each count.
- Balance simple equations by changing only the coefficients, such as 2H₂ + O₂ → 2H₂O.

### 6. Bitterbog Marsh: Acids and Bases (Wren the herbalist, Potion Tester)

Concepts: the pH scale from 0 to 14; acidic, neutral and basic; each pH step is ten times stronger; indicators such as red cabbage juice; neutralization; lab safety.

After this land a player can:
- Sort everyday substances (lemon juice, water, soap and more) as acidic, neutral or basic from their pH.
- Explain that each step on the pH scale is ten times stronger.
- Use an indicator's color to estimate pH.
- Neutralize an acid with a base and name the products, salt and water.
- State the safety rule: never taste or mix chemicals without a grown-up.

### 7. Sky Archive: The Mole (Archivist Tock, The Great Scale)

Concepts: the mole as a counting number (6.022 × 10²³); molar mass in grams per mole; adding atomic masses; converting grams to moles.

After this land a player can:
- Explain that a mole is a count, like a dozen, of 6.022 × 10²³ particles.
- Find the molar mass of simple molecules, such as H₂O = 18 g/mol and CO₂ = 44 g/mol.
- Convert between grams and moles with moles = grams ÷ molar mass.

### Heart of the Vale: Final review

The Muddle battle mixes questions from all seven lands, so it works as a cumulative review. The Elements tab in the Satchel holds 21 element shards hidden around the Vale, each with a short fact. Each teacher's notes stay in the Satchel for review.

### Related standards

The content lines up with these Next Generation Science Standards, from middle school up to early high school: MS-PS1-1 (models of atoms and molecules), MS-PS1-2 and MS-PS1-5 (reactions and conservation of mass), MS-PS1-4 (particle motion, temperature and state), HS-PS1-1 (periodic table patterns from outer electrons), HS-PS1-2 (simple reactions) and HS-PS1-7 (conservation of mass and the mole).

## How to play

1. Open the page and tap **New game**. Turn the sound on: music plays in every land and the characters talk.
2. Follow the yellow arrow. Talk to the teacher in each land to hear the lesson, then take on the challenge to earn the land's Keystone.
3. Beat the Murkling at the gate with riddles about what you learned. Wrong answers cost a heart. Fizz Tonics from chests restore hearts.
4. Collect all seven Keystones, then face the Muddle in the Heart of the Vale.
5. The Satchel (top bar) holds quests, the element shards you have found, the teachers' notes, and options for music, voices and sound effects.

Progress saves on the device. **Start over** is in Satchel > Options and on the title screen.

## Sound and voices

Every land has its own original music, made in the browser with the Web Audio API. The lines spoken by the guides, the quiz narrator and the monsters are recorded ahead of time with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx), an open text-to-speech model (Apache 2.0), and served from `public/voice/`. Each character has a different voice. Until the recordings are in, or if one is missing, the game falls back to the device's own speech, and prefers Premium or Enhanced voices when they are installed.

## Hosting (Cloudflare Pages)

The site is the `public/` folder. It is plain static files with no build step, and every file is kept under Cloudflare's 25 MiB limit.

Cloudflare settings for this repo:

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | leave blank (or `exit 0` if the form insists) |
| Build output directory | `public` |
| Root directory | leave as the repository root |
| Production branch | `main` |

Every push to `main` redeploys the site within a minute or two. The repo stays private, but the `pages.dev` site can be opened by anyone who has the link.

## Building from source

The game is one HTML file built from plain JavaScript parts. No libraries are needed to run it.

```
python3 build.py        # writes public/index.html (and game.js for the tests) from shell.html and the .js parts
```

| File | What it holds |
| --- | --- |
| `data.js` | Elements, facts, question banks, characters and the seven lands |
| `world.js` | Map generation |
| `sprites.js` | Drawn art for characters, tiles and monsters |
| `audio.js` | Music, sound effects, recorded voices and the speech fallback |
| `engine.js` | Movement, dialog, saving and the world loop |
| `minis.js` | The seven challenges and the riddle battles |
| `menu.js` | Satchel, title screen, input and the ending |
| `public/` | The website itself: `index.html`, and `voice/` with the recorded clips packed per land plus `index.json` |
| `tools/` | Scripts that collect the spoken lines and record them |
| `tests/` | Headless playthrough tests (Node and jsdom) |

To re-record the voices after changing any text, run the line collection tests in `tests/`, then `tools/gen.py` (see the notes at the top of each file).
