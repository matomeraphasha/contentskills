# CBG AI Agency brand art

The brand pieces (`text/brand-intro`, `text/brand-outro`, `overlays/mascot-bug`) read two pictures from this folder:

| File | What to put here |
| --- | --- |
| `mascot.png` | The CBG AI Agency mascot (the white and teal robot), PNG with a transparent background, about square (1024x1024 is plenty). A friendly, front-facing pose reads best at small sizes. |
| `logo.png` | The agency logo or wordmark, PNG with a transparent background, wide (for example 1600x400), light enough to read on the dark teal ground. |

Add them with Git LFS (this repository's `.gitattributes` already sends `library/themes/*/art/**/*.png` there):

```sh
git lfs install
cp ~/Downloads/cbg-mascot.png library/themes/cbg-ai-agency/art/mascot.png
cp ~/Downloads/cbg-logo.png   library/themes/cbg-ai-agency/art/logo.png
git add library/themes/cbg-ai-agency/art && git commit -m "Add CBG mascot and logo"
```

Until they are here, the pieces draw a simple stand-in robot and set the agency name in type, so videos still render.
A single video can use a different pose with the piece's `mascot` prop (a picture address such as
`/projects/<name>/assets/mascot-wave.png`).
