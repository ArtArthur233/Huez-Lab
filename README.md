<div align="center">

<img src="icon-180.png" width="96" alt="Huez Lab icon">

# Huez Lab

Learn freestyle at Alpe d'Huez, on a snowboard or on skis.

**[Open the app](https://artarthur233.github.io/Huez-Lab/)**

<img src="anim/indy.jpg" width="24%" alt="Snowboard indy grab"> <img src="anim/box5050.jpg" width="24%" alt="Snowboard 50-50 on a box"> <img src="anim/sk_safety.jpg" width="24%" alt="Ski safety grab"> <img src="anim/sk_boxslide.jpg" width="24%" alt="Ski box slide">

</div>

Huez Lab is a free web app for phones, with no account needed. It brings together a path of tricks to unlock, training sessions, the resort's webcams, weather by altitude and the avalanche risk. The app itself is in French.

## What's inside

| Tab | Content |
| --- | --- |
| **Progression** | The snow day plan, the trick path and home training sessions |
| **Huez** | Links to top up an Aeon Emblem pass, buy a lift pass and book the Pic Blanc cable car, plus the number of open lifts and runs |
| **Webcams** | Seven panoramas of the resort, at the date and time you choose, with zoom and full screen |
| **Conditions** | The avalanche risk, then snow and weather for six spots from 1860 to 3330 m: the past 7 days, today and the next 8 days |
| **Profil** (Profile) | Regular snowboarder, goofy snowboarder or skier, plus theme, backup and updates |

The path has 35 snowboard tricks and 38 ski tricks across five levels: Fondations, Rookie, Rider, Shredder and Pro. Each trick page gives the steps, drills and common mistakes. Every Fondations and Rookie trick has a 3D animation, and so does the snowboard frontside 180 on a kicker.

## Install the app

1. Open [Huez Lab](https://artarthur233.github.io/Huez-Lab/) in Safari (iPhone) or Chrome (Android).
2. On iPhone, tap Share, then "Add to Home Screen". On Android, open the ⋮ menu, then tap "Add to Home screen".

Your progress is stored on your phone. **Before deleting the app, copy your code from Profil > Sauvegarde (Backup)**, or your progress will be lost.

## Updates

The app offers the new version when you open it. You can also ask for it in Profil > "Mettre à jour" (Update). Your progress is never touched.

To detect a new version, the app compares `document.lastModified` with the date of the file online, so every push to `main` counts as a new version, even if the app itself hasn't changed.

## Development

There are no dependencies and no build step: the whole app lives in `index.html`. GitHub Pages publishes the `main` branch.

```sh
git clone https://github.com/ArtArthur233/Huez-Lab.git
cd Huez-Lab
python3 -m http.server 8000   # then open http://localhost:8000
```

| Path | Purpose |
| --- | --- |
| `index.html` | The whole app: styles, tricks, sessions and code |
| `anim/` | Video and poster for each animated trick, named after its id |
| `scripts/anim/` | 3D rendering of the animations |
| `scripts/bra.py`, `scripts/lifts.py` | Fetch the avalanche bulletin and the lift report |
| `.github/workflows/` | Run those two scripts automatically |

### Don't break these

- **Never rename a trick id** (ski ids start with `sk_`): saved progress depends on it.
- Don't rename the `parklab.v1` key, which dates from the app's former name: progress is stored there.
- The steps on a trick page and in its animation must stay identical. To check: `node scripts/anim/check.mjs`.

### Re-rendering an animation

You need Node, Playwright with Chromium, three.js 0.170 and a folder with the `Big.woff2` and `Sch.woff2` fonts, which are not in the repository.

```sh
# check frames at three moments, in seconds (0 = takeoff)
FONTS=<fonts folder> node scripts/anim/render.js <three/build> <output> ollie 0,0.3,0.6
```

Without the times, the script renders every frame of the video, to be assembled with ffmpeg. With `poster` instead of the times, it renders the poster.

## Data

| Data | Source | Refreshed |
| --- | --- | --- |
| Avalanche risk | Official Météo-France bulletin, Grandes Rousses massif | Every hour, more often in the afternoon, on the `data` branch |
| Lifts and runs | Resort report, via [skiradar.fr](https://skiradar.fr/stations/alpe-d-huez) | Twice an hour during the day, on the `lifts` branch |
| Snow and weather | [Open-Meteo](https://open-meteo.com/) model, estimated at each spot's altitude | When the app opens |
| Webcams | Resort images, by Skaping | When each webcam comes into view |

The risk shown is the highest level forecast, including changes during the day. The upper and lower parts of the ski area are shown separately when the bulletin does so. An expired bulletin or a lift report from another day is never shown.

The "Bulletin avalanche" action needs the `METEOFRANCE_KEY` secret, an "API Key" from the portail-api.meteofrance.fr portal. The current one expires on 23 December 2029.

**Huez Lab is not an official resort app.** Before leaving the marked runs, read the full Météo-France bulletin.

## Training sources

<details>
<summary>Ski path</summary>

The ski tricks (ids starting with `sk_`) follow the order these guides have in common:

- PSIA-AASI, [Freestyle Specialist Performance Guide](https://thesnowpros.org/wp-content/uploads/2025/01/Frestyle-Specialist-Performance-Guide-Nov2022_2-2.pdf) and PSIA-NW, [Freestyle Guide](https://www.psia-nw.org/wp-content/uploads/FreestyleGuide_112117.pdf)
- Newschoolers, How to Ski Park, [part 1](https://www.newschoolers.com/news/how-to-ski-park-part-1.50178/) and [part 2](https://www.newschoolers.com/news/read/How-Ski-Park-Part-2)
- Stomp It, [The 10 First Tricks](https://stompitcamps.com/blogs/playful/the-10-first-tricks-to-learn-on-skis) and its individual trick guides
- SkiAddiction, [180](https://skiaddiction.com/blogs/training-education/how-to-180), [nose butter 180](https://skiaddiction.com/blogs/training-education/how-to-nose-butter-180), [540](https://skiaddiction.com/blogs/training-education/how-to-540)
- Prime Skiing, [which tricks to learn first](https://prime-skiing.de/freestyle-skifahren-welche-tricks-man-zuerst-lernen-sollte-pid47967/) (in German)
- ski-park.net, [box or rail](https://www.ski-park.net/box-large-ou-rail-fin-pourquoi-debuter-sur-une-box-est-psychologiquement-plus-facile) and [structuring a session](https://www.ski-park.net/comment-structurer-une-session-de-park-pour-valider-un-nouveau-trick-sans-se-blesser/) (in French)
- Safety: NSAA, [Park SMART](https://nsaa.org/terrainparksafety/); inverted tricks: [Lake Louise](https://www.lakelouiseallmountain.ca/airbag--inverts.html)

</details>

<details>
<summary>Home training, ski</summary>

The ski page has its own exercises and sessions (`HOME_SKI`). Sources:

- Skadefri / Fit to Play (Norway), [freeski programme](https://fittoplay.org/sports/freestyle/freeskiing/): scissors, squats, squat with rotation, hand to the ground, forward and backward jumps, 90° and 270° jumps
- ISPAInt, [injury prevention programme for young Swiss skiers](https://www.frontiersin.org/articles/10.3389/fphys.2022.826212/full): nordic, bridge, dynamic plank, dead bug
- Pat Sharples, [Freeskiing Strength and Form](https://coachweb.com/exercises/101/freeskiing): step-up, single-leg squat, aquaman
- OnTheSnow, [US Ski Team exercises](https://www.onthesnow.com/news/us-ski-teams-training-exercises/): single-leg squat to a box, lateral jumps
- Löfquist and Björklund, [landing forces in slopestyle](https://pmc.ncbi.nlm.nih.gov/articles/PMC7745909): about twice body weight on a 180
- Hinge Health, [stretches for skiing](https://www.hingehealth.com/gb/en/resources/articles/ski-exercises/): calves, front and back of the thighs

Where a source gives no sets or reps, and for the lying grabs and the 180 jump, the content comes from the ski path drills or is adapted for home.

</details>

<details>
<summary>Before the day and after the session</summary>

Two standing sessions at the foot of the slopes, in snowboard and ski versions (`SLOPE_EX`). Before: dynamic movements only. After: stretches held for 30 s.

- Behm et al. 2016, [effects of stretching before exercise](https://pubmed.ncbi.nlm.nih.gov/26642915/): held stretches slightly reduce performance right afterwards, dynamic ones don't
- PhysioExtra, [ski and snowboard warm-up](https://physioextra.ca/en/health-tips/warm-up-skiing-snowboarding/)
- Big White, [warm-up and stretches](https://bigwhite.com/explore-big-white/blog/mountain-safety/stretch-it-out-pro-ski-snowboard-warm-stretches): dynamic before, held for 20 to 45 s after
- Afonso et al. 2021, [stretching after exercise](https://pmc.ncbi.nlm.nih.gov/articles/PMC8133317/): no proven effect on muscle soreness

</details>
