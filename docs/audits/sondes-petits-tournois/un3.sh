cd /tmp/claude-0/s/815035652017/scratchpad/pt; mkdir -p $6; f=$6/$1_$2_$7.txt; [ -s $f ] && exit; [ "${8:-0}" != 0 ] && export DEPART=$8; [ -n "$REP" ] && [ "$1" != A ] && export REPRISE=${REP}
node carriere.mjs $PWD/banc3 $1 $2 $3 $4 $5 > $f.tmp 2>&1; mv $f.tmp $f
