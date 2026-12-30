#!/bin/bash
# Run from repo root after medals.py. Pack one lookup strip per light rig.
set -euo pipefail
d=build/medals
convert "$d"/{USD,EUR,GBP,AUD,JPY,CAD,CHF,HKD,VND}.png -resize 320x320 +append "$d"/strip.png
tone(){
 local s=$1
 shift
 convert "$@" +append -filter Triangle -resize 256x1! "$d"/lut.png
 convert "$d"/strip.png "$d"/lut.png -channel RGB -clut +channel "$d"/"$s".png
}
tone mint xc:'#00111b' xc:'#022235' xc:'#006370' xc:'#1fccca' xc:'#8ef8fa' xc:'#f2fffd'
tone violet xc:'#080725' xc:'#15134c' xc:'#48368e' xc:'#9480fb' xc:'#c7c8ff' xc:'#faf7ff'
tone gold xc:'#1d0902' xc:'#492207' xc:'#a85a0a' xc:'#f6af40' xc:'#ffe19b' xc:'#fffced'
convert "$d"/{mint,violet,gold}.png -append -quality 91 dist/assets/currency.webp
convert "$d"/FX.png -resize 164x164 "$d"/lut.png -channel RGB -clut +channel -quality 96 dist/assets/seal.webp
