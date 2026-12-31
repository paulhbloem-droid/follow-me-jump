#!/bin/bash
# Makes the nature and place sounds in sounds/ from the CC0 recordings in the npm package "game-sound-effects" 0.2 (see sounds/CREDITS.md).
# usage: tools/sounds/make.sh <folder with the unpacked mp3 files, one per recording: bird-1.mp3 ...>
# name  recording  low cut (Hz: takes away the rumble of the recording)  L = loop, evened out to the same loudness; C = call, evened out to the same peak
set -e; src=$1; out=$(dirname "$0")/../../sounds; mkdir -p "$out"
one() {
  local b=64k; [ "$4" = C ] && b=56k; local hp="highpass=f=$3,highpass=f=$3" key=mean to=-22; [ "$4" = C ] && key=max && to=-3
  local v=$(ffmpeg -hide_banner -i "$src/$2.mp3" -af "$hp,volumedetect" -f null - 2>&1 | sed -nE "s/.*${key}_volume: ([-0-9.]+) dB.*/\1/p") lim=""; [ "$4" = L ] && lim=",alimiter=limit=0.8:level=0"
  ffmpeg -v error -y -i "$src/$2.mp3" -af "$hp,volume=$(awk "BEGIN{print $to - ($v)}")dB$lim" -map_metadata -1 -ac 1 -ar 44100 -c:a libmp3lame -b:a $b "$out/$1.mp3"
}
while read -r n r h k; do one $n $r $h $k & done <<'T'
birds forest-1 900 L
woods forest-5 1100 L
jungle forest-2 1100 L
crickets crickets-2 1500 L
traffic traffic-4 60 L
crowd crowd-1 120 L
wind wind-4 90 L
stream water_flow-2 150 L
rapids water_flow-3 90 L
lap water_flow-1 120 L
engine generator-1 60 L
bird1 bird-1 1200 C
bird2 bird-2 1200 C
bird3 bird-3 1200 C
bird4 bird-4 1200 C
bird5 bird-5 1000 C
gull1 seagull-1 600 C
gull2 seagull-2 900 C
gull3 seagull-3 600 C
gull4 seagull-5 900 C
wave1 ocean_wave-1 50 C
wave2 ocean_wave-2 50 C
wave3 ocean_wave-3 50 C
wave4 ocean_wave-4 50 C
owl1 owl-1 200 C
owl2 owl-3 200 C
frog1 frog-1 200 C
frog2 frog-2 200 C
drip1 drip-2 250 C
drip2 drip-4 250 C
gust1 wind-1 90 C
gust2 wind-2 90 C
cow cow-1 90 C
sheep1 sheep-1 250 C
sheep2 sheep-3 250 C
rooster rooster-3 400 C
duck duck-2 300 C
crow crow-1 500 C
monkey monkey-1 200 C
bubble1 bubbles-1 150 C
bubble2 bubbles-2 150 C
T
wait; ls "$out" | wc -l; du -ch "$out"/*.mp3 | tail -1
