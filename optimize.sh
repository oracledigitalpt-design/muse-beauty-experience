#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist/assets
tile() {
  local name="$1" source="$2" rect="$3"
  magick "originals/$source.png" -crop "$rect" +repage -strip -quality 84 "dist/assets/$name.webp"
}
for image in soft pedicure; do
  magick "originals/$image.png" -strip -quality 84 "dist/assets/$image.webp"
done
tile natural makeup 724x724+0+0
tile evening makeup 724x724+724+0
tile bridal makeup 724x724+1448+0
tile almond nails 512x1024+0+0
tile square nails 512x1024+512+0
tile oval nails 512x1024+1024+0
tile hair-waves hair 627x627+0+0
tile hair-balayage hair 627x627+627+0
tile hair-curls hair 627x627+0+627
tile hair-bob hair 627x627+627+627
tile lash-natural lash 768x512+0+0
tile lash-cat lash 768x512+768+0
tile lash-volume lash 768x512+0+512
tile lash-lift lash 768x512+768+512
tile brow brows 656x599+0+0
tile brow-lamination brows 656x599+656+0
tile brow-tint brows 656x599+0+600
tile brow-henna brows 656x599+656+600
tile face ritual 630x623+630+0
tile body ritual 630x623+0+623
tile ritual ritual 630x623+630+623
