IDS=$(cat datos-fuente/_ids24.txt)
node scripts/mundo.mjs candidatos "$IDS" > datos-fuente/_cand24.log 2>&1
L=$(echo "$IDS" | sed 's/zuul/zuul=Zuul_(dinosaur)/')
node scripts/fuentes.mjs datos-fuente/mundo/pbdb-2-4.json "$L" > datos-fuente/_fuentes24.log 2>&1
echo FIN >> datos-fuente/_fuentes24.log
