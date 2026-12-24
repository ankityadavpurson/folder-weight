// Electron's own `fs` opens every .asar file it looks at as if it were a folder. It then keeps the file locked, which
// blocks other apps from updating, and reports the wrong size. `original-fs` is Node's plain `fs`.
module.exports = require("original-fs");
