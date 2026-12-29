#!/bin/bash
set -e
font=node_modules/@fontsource/marcellus/files/marcellus-latin-400-normal.woff
readarray -t details < <(node --input-type=module -e "import {wedding as w,date} from './config.js'; console.log(w.couple[0][0]);console.log(w.couple[1][0]);console.log(date(w.events[1]))")
convert -size 1200x630 gradient:'#eff5fc-#fff4df' \
  \( public/sunlit-portrait.webp -crop 1060x984+0+500 +repage -resize x630 \
     \( -size 630x679 gradient:black-white -rotate 90 -negate -level 0%,23% -sigmoidal-contrast 6x50% \) \
     -alpha off -compose CopyOpacity -composite \) -gravity East -compose Over -composite \
  -gravity Center -font "$font" -fill '#76511b' -pointsize 23 -kerning 5 -annotate -285-194 'WEDDING INVITATION' \
  -fill '#17365c' -pointsize 63 -kerning 2 -annotate -285-83 "${details[0]^^}" \
  -pointsize 70 -annotate -285+84 "${details[1]^^}" \
  -fill '#9c6b24' -kerning 0 -pointsize 51 -annotate -285+0 '&' \
  -stroke '#ba924e' -strokewidth 2 -draw 'line 175,315 263,315 line 367,315 455,315' \
  -stroke none -fill '#17365c' -pointsize 32 -annotate -285+198 "${details[2]}" \
  -strip -quality 90 public/garden-share.jpg
