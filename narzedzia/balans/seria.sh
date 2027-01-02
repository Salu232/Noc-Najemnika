#!/bin/bash
# bash seria.sh <katalog wyników> <ziarna> [plik próby]: kampanie „dobry” i „slaby” dla podanych ziaren, najwyżej 4 naraz
cd "$(dirname "$0")"; O=$1; [ -n "$3" ] && export PROBA=$3
for z in $2; do for p in dobry slaby; do echo "$p $z"; done; done | xargs -P 4 -L 1 bash -c 'bash kampania.sh $0 $1 '"$O"
echo gotowe > $O/koniec
