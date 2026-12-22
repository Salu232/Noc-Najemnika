#!/bin/bash
# Kampania automatem, stan przechodzi z nocy na noc. bash kampania.sh <dobry|slaby> <ziarno> <katalog wyników>
# OD=<katalog>: zacznij od Kurhanu ze stanów po Bagnie z tamtej serii (szybkie porównanie samych nocy Kurhanu)
cd "$(dirname "$0")/../.."; P=$1 Z=$2 O=$3; mkdir -p $O; S=-; L=("polana 1" "bagno 1" "kurhan 1" "kurhan 2" "kurhan 3" "kurhan 4")
[ -n "$OD" ] && S=$OD/stan-$P-$Z-bagno1.json && L=("${L[@]:2}")
for m in "${L[@]}"; do set -- $m
  timeout 115 node narzedzia/balans/noc.mjs $1 $2 $P $Z $S $O/stan-$P-$Z-$1$2.json > $O/$P-$Z-$1$2.txt 2>&1; S=$O/stan-$P-$Z-$1$2.json; done
