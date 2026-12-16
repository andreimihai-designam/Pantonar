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
