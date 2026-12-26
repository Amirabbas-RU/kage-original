STYLE="Antique Japanese woodblock print and Edo-period book illustration, fine sumi ink linework, delicate hand-cut line texture, restrained palette of aged parchment, warm ivory, antique beige, soft sepia, muted brown, charcoal and ink black, absolutely no red and no bright colors, aged archival paper with subtle foxing, museum-quality plate, no text, no calligraphy, no letters, no signature, no seals, no stamps, no watermark, no frame, no border"
PLAIN="isolated on a completely plain, flat, empty pale ivory paper background with nothing else in the image"
gen() {
  higgsfield generate create seedream_5_0_flash --prompt "$3. $STYLE" --aspect_ratio "$2" --wait --wait-timeout 10m --json > "$1.json" 2>&1
  url=$(grep -oE '"result_url": "[^"]*"' "$1.json" | head -1 | cut -d'"' -f4)
  [ -n "$url" ] && curl -sL "$url" -o "$1.src" && echo "$1 ok" || echo "$1 FAILED: $(head -c 200 $1.json)"
}
gen samurai 2:3 "A single full-length standing samurai warrior in ornate o-yoroi lamellar armour, kabuto helmet with a crescent crest, menpo half face mask, both hands resting on the hilt of a sheathed katana held upright before him, three-quarter view, calm and commanding, long cloth sashes stirring in the wind, the complete figure from helmet to feet, correct anatomy, $PLAIN"
gen mask-koomote 3:4 "A single serene young woman Ko-omote Noh mask, front view, aged ivory gesso with fine crackle, thin painted brows, $PLAIN"
gen mask-hannya 3:4 "A single horned Hannya Noh mask, front view, aged ivory and bronze-brown gesso with fine crackle, long curving horns, $PLAIN"
gen mask-okina 3:4 "A single smiling old man Okina mask with tufted white beard and eyebrow tufts, front view, aged wood and gesso, $PLAIN"
gen mask-kitsune 3:4 "A single white fox Kitsune mask, front view, aged ivory lacquer with fine charcoal brushwork, $PLAIN"
gen scroll 21:9 "An emakimono handscroll panorama: a small procession of mounted samurai and foot retainers crossing an arched wooden bridge over a river, pines and thatched roofs, scenes separated by flat stylised kasumi cloud bands, wide and airy"
gen craft 3:4 "A classical encyclopaedia study plate of mask-making: a half-carved Noh mask emerging from a block of pale hinoki wood, a row of carving chisels and gouges, fine brushes, small pigment bowls and a lacquer cup, arranged with care on an otherwise empty page, no people, no hands"
gen finale 16:9 "A lone samurai seen from behind, small in the frame, walking away along a mountain path into deep drifting mist, a few tall pines fading into fog, vast empty misty space, very minimal and quiet"
gen botanical 2:3 "A botanical study of a chrysanthemum stem and a sprig of maple leaves, gently curving, delicate and airy, $PLAIN"
higgsfield account status
