#!/bin/bash
# chata wiedźmy od wzorców do gry: chataw.sh <katalog z bagno_chata_wiedzmy_{wzor,wnetrze}-2x.png> <katalog roboczy> [m]   (m = od nowa maski, ~20 s)
set -e; cd "$(dirname "$0")/../.."; Z=$1; R=$2; mkdir -p "$R"
[ "$3" = m ] && python3 -I narzedzia/bagno/chataw.py "$Z/bagno_chata_wiedzmy_wzor-2x.png" "$Z/bagno_chata_wiedzmy_wnetrze-2x.png" "$R/x.png"
python3 -I narzedzia/plac/wzorzec.py narzedzia/bagno/chataw.json "$R/x.png" "$R"
python3 narzedzia/plac/wzorce-js.py --mapa bagno "$R" kamien chataw   # wz-kamien.json musi leżeć w katalogu roboczym
cp "$R"/wz-chataw.webp "$R"/wz-chataw-{zaslony,izba,zamk,otw}.webp grafika/bagno/
