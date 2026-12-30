cd /tmp/claude-0/s/815035652017/scratchpad/l5; [ "$7" != 0 ] && export DEPART=$7
mkdir -p $6; f=$6/$1_$2_$8.txt; [ -s $f ] && exit; node outils/carriere.mjs $PWD/banc $1 $2 $3 $4 $5 > $f.tmp 2>&1; mv $f.tmp $f
