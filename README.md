# Pantonar

Color studio with approximate Pantone matching, HEX/RGB/CMYK editing and local palettes.

## Hosting
GitHub Pages: deploy from `main`, root directory. No login is required for visitors. Files are static; no credentials or backend are included.

## Color accuracy
Public unofficial reference catalog: https://github.com/codeowais/pantone-archive . Matching uses Lab ΔE76 derived from sRGB. CMYK is a generic mathematical estimate, not an ICC print separation. Validate with physical swatches and proofs.

## Updates
This repository is the canonical source. All future Pantonar changes must be committed here and published through GitHub Pages.

## Palette migration
Export JSON in the old application and import it here. Browser storage is isolated per website origin.


## Description generator and harmonies
The top text field interprets Romanian/English color names, HEX values and supported modifiers locally. It uses a keyword dictionary, not an AI service. Unrecognized descriptions show a clarification message. The recognized interpretation is displayed before manual refinement. Each successful generation creates a new saved 10-color palette and fixes its base, preserving existing palettes.

All 18 Explore modes provide 10 distinct HEX swatches, including their base. Geometric anchor hues are supplemented by tonal variations; at black/white limits, a tonal scale fills otherwise duplicate results. Styles are creative suggestions, not guaranteed aesthetic or print matches.

Run regression checks with `node tests/harmonies.test.cjs`.
