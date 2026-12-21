IDS=$(cat datos-fuente/_ids3.txt)
node scripts/mundo.mjs candidatos "$IDS" > datos-fuente/_cand3.log 2>&1
IDF=$(echo "$IDS" | sed 's/=Dire wolf//;s/=Ursus spelaeus//')
L=$(echo "$IDF" | sed 's/aenocyon/aenocyon=Dire_wolf|Aenocyon/;s/ursus-spelaeus/ursus-spelaeus=Cave_bear|Ursus spelaeus/;s/otodus,/otodus=Otodus_megalodon|Otodus megalodon,/')
node scripts/fuentes.mjs datos-fuente/mundo/pbdb-3.json "$L" > datos-fuente/_fuentes3.log 2>&1
echo FIN >> datos-fuente/_fuentes3.log
