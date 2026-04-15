#!/bin/zsh
set -euo pipefail

cd "/Users/paramveersingh/Library/CloudStorage/OneDrive-UniversityofCalifornia,Davis/Projects/2026/Auto-Thinner and Weeder ROI Calculator/smart-spray-roi--main/public"

echo "Serving local review build at http://127.0.0.1:8010"
python3 -m http.server 8010 --bind 127.0.0.1
