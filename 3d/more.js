// Gathers the newer sports of 3d/sports.js and the places they are played in: tennis and netball, climbing, sailing, BMX and slalom. A new file with sports: one line here, and its name in fmjFiles (index.html).
import { RACKET, COURTS } from "./racket.js";
import { CLIMB, WALLS } from "./climb.js";
import { SAIL, SEAS } from "./sail.js";
import { RIDE, TRACKS } from "./ride.js";
export const MORE = { ...RACKET, ...CLIMB, ...SAIL, ...RIDE }, SPOTS = { ...COURTS, ...WALLS, ...SEAS, ...TRACKS };
