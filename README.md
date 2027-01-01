# Catch Me If You Can

Pilot kids' game. Pick a hero (Floyd the white ninja, Nia the black belt water ninja, or Red Dino) and hold the phone like a doll: the hero walks, runs, jumps, slides, flies and uses a special power, with a cartoon sound for each move.

Play it on an iPhone in Safari: https://paulhbloem-droid.github.io/follow-me-jump/

Everything is in `index.html` (no build step, no backend), except the 3D test drive in `3d/` (uses [three.js](https://threejs.org), MIT licence; models made by `tools/cruise3d`, one file per hero, only the chosen one is loaded). The bikes are in `3d/bikes.js`, their decals, exhausts, motors, batteries and turbos in `3d/mods.js`, and the garage where riders customise them in `3d/garage.js`. `sw.js` lets it start and play without internet after it has been opened once online. Sports (menu group Sports, one player): the list and medal limits are in `3d/events.js`, start/HUD/medals in `3d/sports.js`, the sports in `3d/games.js` and the ball games with their halls and garden in `3d/balls.js`, stadium, pools, darts hall and ski hill in `3d/arena.js`, the heroes' sport poses in `3d/athlete.js`; menu pictures come from `tools/menu/shots.js`.
