#!/bin/bash
# chata Polany od wzorców do gry: chata.sh <katalog z polana_chata_wzor-2x.png i polana_chata_wnetrze-2x.png> <katalog roboczy>
set -e; cd "$(dirname "$0")/../.."; Z=$1; R=$2; mkdir -p "$R"
python3 -I narzedzia/polana/chata.py "$Z/polana_chata_wzor-2x.png" "$Z/polana_chata_wnetrze-2x.png" "$R/x.png"
python3 -I narzedzia/plac/wzorzec.py narzedzia/polana/chata.json "$R/x.png" "$R"
python3 narzedzia/plac/wzorce-js.py --mapa polana "$R" chata
cp "$R"/wz-chata.webp "$R"/wz-chata-zaslony.webp "$R"/wz-chata-izba.webp "$R"/wz-chata-zamk.webp "$R"/wz-chata-otw.webp grafika/polana/
ls -la grafika/polana/wz-chata*
