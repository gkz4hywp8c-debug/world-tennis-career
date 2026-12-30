[ "$8" != 0 ] && export DEPART=$8
node outils/carriere.mjs $PWD/$1 $2 $3 $4 $5 $6 > $7/$1-$2-$3-$5-$6.txt 2>&1
