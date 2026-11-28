# tree-sitter-stellarium

A [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for the [Stellarium](https://stellarium.org/) scripting language.

## About

Stellarium is a free open source planetarium application. Its scripts are evaluated by one of two Qt ECMAScript engines, depending on how Stellarium was built. This parser enables syntax highlighting, code navigation, and other IDE features for Stellarium scripts (`.ssc` and `.inc` files).

The grammar inherits [tree-sitter-javascript](https://github.com/tree-sitter/tree-sitter-javascript) 0.25.0 (`58404d8cf191d69f2674a8fd507bd5776f46cb11`). `grammar.js` and the committed lock are the authored inputs. Generated parser artifacts are produced with Tree-sitter CLI 0.26.3 and are not edited by hand. Modules, JSX, decorators, and `using` are excluded. Parsing another inherited JavaScript family does not make that family a supported Stellarium profile. Upstream MIT terms are in `NOTICE`.

## Features

- Parse compatibility with all 90 scripts and includes in the pinned Stellarium 26.2 corpus
- Portable ECMAScript statement, expression, literal, ASI, and regular-expression forms used by Stellarium scripts
- Stellarium-specific API object highlighting
- Comments (single-line and multi-line)
- All control flow statements (if/else, for, while, switch, try/catch)
- Object and array literals with destructuring
- Function declarations and expressions
- Binary, unary, and ternary operators
- Regular expressions
- Hash-bang line support

The initial `0.1.x` grammar does not yet claim the complete Qt 6.2+
ECMAScript 2016 syntax profile. Its verified compatibility boundary is the
pinned Stellarium 26.2 corpus plus the portable syntax fixtures in this package.

## Installation

### For Zed IDE

Add to your Zed `settings.json`:

```json
{
  "languages": {
    "Stellarium Script": {
      "grammar": "tree-sitter-stellarium",
      "extensions": ["ssc", "inc"]
    }
  }
}
```

### For Neovim

Use with [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter):

```lua
local parser_config = require "nvim-treesitter.parsers".get_parser_configs()
parser_config.stellarium = {
  install_info = {
    url = "https://github.com/fits-ki/tree-sitter-stellarium",
    files = {"src/parser.c"},
    branch = "main",
  },
  filetype = "ssc",
}
```

## Development

### Prerequisites

- Node.js
- The pinned Tree-sitter CLI from `package.json` (`tree-sitter-cli` 0.26.3)
- A C compiler

### Build

```bash
# Install the pinned grammar dependency and CLI
npm ci

# Generate parser from grammar.js. Do not edit src/parser.c by hand.
npx tree-sitter generate

# Run tests
tree-sitter test

# Parse a file
tree-sitter parse example.ssc

# Start playground
tree-sitter playground
```

### Project Structure

```
tree-sitter-stellarium/
├── grammar.js           # Grammar definition
├── src/
│   ├── parser.c         # Generated parser
│   ├── node-types.json  # Node type definitions
│   └── grammar.json     # Generated grammar
├── queries/
│   ├── highlights.scm   # Syntax highlighting
│   ├── locals.scm       # Variable scoping
│   ├── folds.scm        # Code folding
│   └── textobjects.scm  # Text objects for navigation
├── test/
│   └── corpus/
│       └── basic.txt    # Test cases
└── bindings/            # Language bindings
    ├── node/            # Node.js
    ├── python/          # Python
    ├── rust/            # Rust
    ├── go/              # Go
    └── swift/           # Swift
```

## Stellarium API Objects

The grammar highlights these built-in Stellarium objects:

### Core
- `core` - Main scripting API (StelMainScriptAPI)

### Display Managers
- `ConstellationMgr`, `AsterismMgr`, `StarMgr`, `NebulaMgr`
- `SolarSystem`, `LandscapeMgr`, `GridLinesMgr`
- `LabelMgr`, `MarkerMgr`, `ScreenImageMgr`
- `StelMovementMgr`, `StelSkyDrawer`, `StelSkyLayerMgr`
- `SpecialMarkersMgr`, `MilkyWay`, `ZodiacalLight`
- `HipsMgr`, `NomenclatureMgr`

### Plugins
- `Oculars`, `Satellites`, `Quasars`, `Pulsars`
- `Exoplanets`, `Observability`, `EquationOfTime`
- `NavStars`, `MeteorShowers`, `ArchaeoLines`
- `Calendars`, `TelescopeControl`

## License

MIT

## References

- [Stellarium Scripting Documentation](https://stellarium.org/doc/head/scripting.html)
- [Tree-sitter Documentation](https://tree-sitter.github.io/tree-sitter/)
- [ECMAScript 2016 Specification](https://262.ecma-international.org/7.0/)
