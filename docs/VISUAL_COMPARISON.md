# Visual comparison

| Reference (video contact sheet) | MickieWorld (desktop, 1280×720) |
| --- | --- |
| ![reference](../references/screenshots/reference-video-contact-sheet.jpg) | ![mickieworld](../references/screenshots/mickieworld/desktop-contact-sheet.jpg) |

Individual MickieWorld captures: `references/screenshots/mickieworld/desktop-chapter-1..5.jpg`. They were taken with `scripts/capture-world.mjs` on software WebGL (SwiftShader), so anti-aliasing and shadow softness are lower than on a real GPU.

## Chapter by chapter
| Chapter | Matches the reference | Differs |
| --- | --- | --- |
| 1 Arrival | Receding cream and sage arcade, hero animal on a clay podium right of centre, headline left in sans + italic serif, italic aside lower right, plants framing | Hero is Mickie the ginger cat (by brief); animals are stylised sculpts, not photoreal |
| 2 Companions | Forward glide to a cluster of animals on sage and clay podiums with a product pack and bottle behind; two-column pet list | Dog, grey cat, rabbit and budgie instead of the reference's cast |
| 3 Collection | Close pass over a food bag, pump bottle, bowl and rope toy with a numbered product list | Packaging is original MickieWorld art; list shows real catalogue prices and opens the product modal |
| 4 Philosophy | Animal resting on a stepped round sage podium, four values listed | Original cat model and MickieWorld copy |
| 5 Their World | Camera rises for a high overview of the arcade | Overview angle tuned so the whole corridor reads on 16:9 and on phones |
| Footer | Oversized dark-green wordmark on cream | Wordmark is `MickieWorld` (two-tone) |

## Known visual gaps
- Fur and faces are simpler than the reference's rendered animals. A licensed rigged GLB can be swapped in per animal (MODEL_INTEGRATION_GUIDE).
- The reference's soft global illumination is approximated with a hemisphere light, Lightformer environment and one shadowed sun; there is no baked lighting.
