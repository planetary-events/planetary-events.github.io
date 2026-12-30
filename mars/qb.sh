#!/bin/bash
set -e
cd /home/claude/work && python3 assemble.py >/dev/null
cd /home/claude/mars && python3 ../i18n/build_i18n.py >/dev/null && python3 proto_build.py >/dev/null
mkdir -p pubsite/tex pubsite/saisons && cp ../work/tex/*.jpg pubsite/tex/ && cp ../work/saisons/*.json ../work/saisons/*.bin pubsite/saisons/ 2>/dev/null; python3 split_build.py
echo build ok
