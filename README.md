# ColorPaletteCreator

A thoughtful, browser-based workspace for exploring color. Build five-color palettes with six harmony modes, edit and lock individual swatches, undo changes, and see your colors in a live design preview.

Search named colors or HEX/RGB values, find nearby shades, blend colors with normal, multiply, and screen modes, and check text contrast against WCAG AA and AAA thresholds. Extract palettes from images without uploading them to a server.

Save named palettes in your browser and export CSS variables, JSON, SVG, or PNG. Responsive, keyboard-friendly, and hosted on Vercel, with no account or API key required. Rust and WebAssembly extract the dominant colors from imported images directly on your device. Rust builds the static site for Vercel and serves the local development preview.

Cargo runs the color regression suite against the browser module using Boa, covering parsing, contrast, blending, and palette harmony.

Run `cargo run --locked --bin preview` for local development and `cargo run --locked --bin package-site` to build the site. Run `cargo test --locked --test color` to run the tests.
