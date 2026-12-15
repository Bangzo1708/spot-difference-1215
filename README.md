# spot-difference-1215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Bangzo1708/spot-difference-1215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Bangzo1708/spot-difference-1215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

The Twin Windows — Spot the Difference is a polished, fully offline spot-the-difference game with four hand-drawn SVG scenes — Harbour at Dawn, Night Market, Kestrel-9 Station, and Botanical Garden — hiding 34 differences in total. Each scene pairs two near-identical pictures side by side with found-difference markers, a remaining counter, a timer and score, limited hints, and a magnifier for close inspection. It supports mouse and full keyboard play, escalating difficulty, win/lose states, and instant restart, with no dependencies and no network calls.

## Run it

```sh
# Generate the /output bundle (game/, screenshots/, dossier.json):
node main.ts

# Or play it locally in your browser:
node serve.ts
# then open the printed http://localhost URL
```

## Features

- **4 scenes, 34 differences** — Harbour at Dawn, Night Market, Kestrel-9 Station, Botanical Garden; every scene is original inline SVG art, no external assets.
- **Twin panels** — two near-identical pictures side by side; found differences get ring markers on both panels, with a live remaining counter.
- **Hint, timer, score** — limited hints that pulse the next unfound difference, a per-scene countdown, mistake penalties, and a final score with win/lose screens.
- **Magnifier** — hold or toggle to zoom either panel for pixel-hunting details.
- **Keyboard + mouse** — click/tap a difference, or move the reticle with arrow keys / WASD and confirm with Enter/Space; `H` for hint, `M` for magnifier, `R` to restart.
- **Offline & deterministic** — no dependencies, no network; two runs of `node main.ts` produce identical output.
- **Screenshots** — `screenshots/` holds four real renders: mid-game play, a hint pulse, the win screen, and the title scene picker.

## Controls

| Input | Action |
|---|---|
| Click / tap | Mark a difference |
| Arrow keys / WASD | Move the keyboard reticle |
| Enter / Space | Confirm the reticle position |
| H | Use a hint |
| M | Toggle magnifier |
| R | Restart scene |
| Esc | Back to title |

---

<sub>Entered on [make.fun](https://make.fun/?ref=dkj7ja9h&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
