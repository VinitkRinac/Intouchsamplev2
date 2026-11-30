InTouch by Rinac - Vol 1, FY 2026-27

index.html              page markup (logo sprite is inlined)
assets/css/intouch.css  all styles, scoped under .rit  (design tokens at the top)
assets/js/intouch.js    pendulum bulb, snow, light/dark mode, cursor glow, game, quiz
                        CONFIG object at the top: stat figures, game URL, image URLs
assets/img/             logo.jpg (original), rinac-logo.svg (dark), rinac-logo-white.svg

Preview: open index.html in a browser (no build step, no server needed).
WordPress: upload assets/ to the theme or media folder, update the two asset paths in
index.html, and paste the <div class="rit"> block into a Custom HTML block or page template.
Sticky site header: set --rit-offset on .rit to the header height.
