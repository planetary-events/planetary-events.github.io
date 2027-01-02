#!/bin/bash
# Prépare la sauvegarde pour OneDrive (D:\xavier\OneDrive\Documents\Backup_claude\Planetary-Events) :
# git bundles complets des 3 dépôts (coupés en morceaux de 20 Mo), sources du jour en zip, VERSIONS.md, MODE_EMPLOI.md, CAHIER_PROJET.md, LISEZMOI.txt, restaurer.bat.
# Sortie : /mnt/user-data/outputs/pev-backup ; ensuite device_commit_files vers le dossier OneDrive (mêmes noms : OneDrive garde l'historique).
set -e; B=/mnt/user-data/outputs/pev-backup; L=$B.lisezmoi; [ -d $B ] && cp $B/LISEZMOI.txt /tmp/pev_lisezmoi 2>/dev/null; cp $B/git/restaurer.bat /tmp/pev_restaurer 2>/dev/null || true
rm -rf $B; mkdir -p $B/git
(cd /home/claude/srcgit && git bundle create -q $B/planetary-events_sources.bundle --all)
(cd /home/claude/planetary-events.github.io && git bundle create -q $B/planetary-events_page.bundle --all)
(cd /home/claude/phemu-jupiter && git bundle create -q $B/phemu-jupiter_ancienne-adresse.bundle --all)
cp /home/claude/srcgit/VERSIONS.md /home/claude/srcgit/MODE_EMPLOI.md /home/claude/srcgit/CAHIER_PROJET.md $B/
(cd /home/claude/srcgit && git archive --format=zip -o $B/sources_actuelles.zip HEAD -- . ':(exclude)tools/rappr/node_modules')
cd $B; for f in *.bundle; do if [ $(stat -c%s $f) -gt 23000000 ]; then split -b 20000000 -d -a 2 $f git/$f.part; rm $f; else mv $f git/; fi; done
[ -f /tmp/pev_lisezmoi ] && cp /tmp/pev_lisezmoi LISEZMOI.txt; [ -f /tmp/pev_restaurer ] && cp /tmp/pev_restaurer git/restaurer.bat
find $B -type f -printf "%s %p\n" | sort -k2
