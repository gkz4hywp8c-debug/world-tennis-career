cd /tmp/claude-0/s/815035652017/scratchpad/d7/c; [ "$7" != 0 ] && export DEPART=$7
mkdir -p $6; node outils/carriere.mjs $PWD/banc $1 $2 $3 $4 $5 > $6/$1_$2_$4_$5.txt 2>&1
