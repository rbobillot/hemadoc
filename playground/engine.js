// The engine of the playgrounds in the docs of hemadoc. They show two languages, so there is an engine
// for each. `scripts/playground` makes `pond.js` and `config.wasm`, which are not in git.
import * as config from './config.js'
import * as pond from './pond.js'

export const engines = { toml: config, sh: pond }
