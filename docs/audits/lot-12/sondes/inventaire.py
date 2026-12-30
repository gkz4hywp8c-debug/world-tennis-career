"""Inventaire final : reprend celui du lot 0, n'efface aucune ligne, met à jour l'état et le test."""
import csv,sys
src,out=sys.argv[1:]
R=list(csv.DictReader(open(src),delimiter=';')); C='Corrigé'; E='Correction prête, éteinte'; O='Ouvert, accepté'
U={ 2:(E,'lot6-regles : 6D forme'),8:(E,'lot6-regles : 6D stress'),12:(E,'lot6-regles : 6D soin'),15:(E,'lot6-regles : 6D interview'),26:(E,'lot6-regles : 6D confiance'),31:(E,'lot6-regles : 6D'),52:(E,'lot6-regles : 6D repos'),
 13:('Partiel','lot11-preparation : B12 ; nom et contact de l’éditeur à fournir'),18:(C,'lot4-contre-audit : CA-01'),19:(E,'lot7-qualites : L13'),20:(C,'Mesure dans Chromium + lot4-contre-audit : CA-05'),21:(C,'lot4-contre-audit : CA-07'),27:(E,'lot7-qualites : L04'),32:(C,'lot4-contre-audit : CA-03'),33:(C,'lot9-saison'),35:(C,'lot4-contre-audit : CA-01, CA-02'),38:(C,'lot3a-clarte : A3, au jour près'),
 40:('Partiel','lot3a-clarte ; essai iPhone manquant'),42:(E,'lot6-regles : 6A'),43:(E,'lot6-regles : 6A'),44:(E,'lot6-regles : 6A'),45:(O,'Deux calculs gardés : les réunir changerait tout le circuit, à étudier à part'),46:(O,'Étude D7, limite 3 : le réduire ne suffit pas, gardé tel quel'),47:(E,'lot6-regles : 6B'),48:(C,'lot11-preparation : T7'),49:(E,'lot6-regles : 6C'),50:(E,'lot6-regles : 6D fatigue adverse'),51:(E,'Étude du lot 5'),53:(E,'lot6-regles : 6E'),54:(E,'lot6-regles : 6E'),55:(O,'Décision D11 : les primes sont conservées'),56:(O,'Étude du lot 5'),
 72:(O,'Seulement si l’ancienne version est republiée'),73:(O,'Reste de la carrière intact'),81:('Ouvert','Décision du propriétaire après avis juridique')}
for n in range(57,72): U[n]=(C,'lot4-contre-audit' if n>=61 else 'lot4-technique')
for n in range(74,81): U[n]=(C,'lot4-technique')
U[79]=(C,'Mesure dans Chromium ; lecteur d’écran réel non testé')
for r in R:
    n=int(r['Identifiant'][4:]); 
    if n in U: r['État réel'],r['Test de validation']=U[n]
w=csv.DictWriter(open(out,'w'),R[0].keys(),delimiter=';'); w.writeheader(); w.writerows(R)
from collections import Counter; print(len(R)); 
for k,v in Counter((r['État réel'].split(' et ')[0]) for r in R).items(): print(k,v)
print([ (r['Identifiant'],r['Priorité']) for r in R if r['Priorité'] in('P0','P1','P2') and not (r['État réel'].startswith('Corrigé') and 'éteinte' not in r['État réel'])])
