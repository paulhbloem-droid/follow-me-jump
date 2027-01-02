# Catch Me If You Can

Pilot kids' game. Pick a hero (Floyd the white ninja, Nia the black belt water ninja, or Red Dino) and hold the phone like a doll: the hero walks, runs, jumps, slides, flies and uses a special power, with a cartoon sound for each move.

Play it on an iPhone in Safari: https://paulhbloem-droid.github.io/follow-me-jump/

**Dress up**: every hero can get a name, hats, glasses, belts, shoes and extras, bought once with the coins won in the 3D drive. The list (names, prices, who can't) is `DRESS` in `index.html`; the things are sculpted in `tools/dress/items.glsl` and baked by `tools/dress/bake.js` (2D, `art/dress.webp`) and `tools/cruise3d/mesh.js dress` (3D, `3d/dress/`), put on by `3d/dress.js`. Names stay on the device. **Sports clothes**: each sport in `3d/events.js` says what heroes `wear` at first (`WEAR`: team, club, swim, dive, snow, bike); `3d/kit.js` puts it on, the shapes come from `tools/dress/kit.glsl` (`mesh.js kit`, `3d/kit/`).

**On foot**: in every free ride of the 3D drive the player can get off, walk, run, jump and swim, and get back on (`3d/walk.js`). While walking `S.foot` is set, `S.b` is the walker and `S.foot.ride` the ride that waits.

**RC cars** (`3d/rc*.js`): a town raced through at RC-car height. `rc.js` runs the game, `rccars.js` has the cars and garage parts, `rctown.js` the course (`TRACK`) and secret ways (`CUTS`), `rcdrive.js` the driving, `rclife.js` people and animals, `rcsound.js` the sounds, `rcgarage.js` the garage. After changing the town run `node tools/rc/check.js pebble,needle`. Nobody is ever hurt.

**Follow me**: the bonus round after a win (and a button in free play). Another hero shows a row of moves, the player copies them by moving the phone or with the sticks. The moves are `FM` and the round is `follow` in `index.html`.

Everything is in `index.html` (no build step, no backend), except the 3D test drive in `3d/` (uses [three.js](https://threejs.org), MIT licence; models made by `tools/cruise3d`, one file per hero, only the chosen one is loaded). The bikes are in `3d/bikes.js`, their decals, exhausts, motors, batteries and turbos in `3d/mods.js`, and the garage where riders customise them in `3d/garage.js`. The two big deserts (sand dunes and red canyon) are laid out in `3d/wild.js`, with their map and places to find in `3d/wildmap.js`. `sw.js` lets it start and play without internet after it has been opened once online. Sports (menu group Sports, one player): the list and medal limits are in `3d/events.js`, start/HUD/medals in `3d/sports.js`, the sports in `3d/games.js` and the ball games with their halls and garden in `3d/balls.js`, `3d/gym.js`, `3d/field.js`, `3d/surf.js`, tennis and netball in `3d/racket.js`, climbing in `3d/climb.js`, sailing in `3d/sail.js`, BMX and slalom in `3d/ride.js` (gathered by `3d/more.js`), stadium, pools, darts hall and ski hill in `3d/arena.js`, the heroes' sport poses in `3d/athlete.js`; menu pictures come from `tools/menu/shots.js`.
