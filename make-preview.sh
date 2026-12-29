#!/bin/bash
set -e
fonttools ttLib.woff2 decompress node_modules/@fontsource/pinyon-script/files/pinyon-script-latin-400-normal.woff2 -o /tmp/font.ttf
readarray -t details < <(node --input-type=module -e "import {wedding as w,date} from './config.js'; console.log(w.couple[0][0]);console.log(w.couple[1][0]);console.log(date(w.events[1]))")
convert -size 1200x630 xc:'#061534' \( public/chapel.webp -resize 520x \) -gravity East -composite \( public/couple.webp -resize 470x \) -gravity SouthEast -geometry +24-12 -composite \( public/flowers.webp -resize 570x \) -geometry -15-130 -composite -gravity Center -fill '#faf8f2' -font /tmp/font.ttf -pointsize 100 -annotate -260-134 "${details[0]}" -pointsize 65 -fill '#edce8f' -annotate -260-36 '&' -pointsize 108 -fill white -annotate -260+58 "${details[1]}" -font DejaVu-Serif -fill '#edce8f' -pointsize 29 -annotate -260+195 "${details[2]}" -quality 86 public/share.jpg
