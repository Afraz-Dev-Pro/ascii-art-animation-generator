// Bakes your photo into my-portrait.js so index.html shows it when you double-click it
// (browsers block reading pixels from local image files, but embedded photos are fine).
//
// Usage:  node tools/embed-photo.js my-photo.jpg
// Needs Node.js, no packages. Settings come from portrait.js (or your existing my-portrait.js).
// my-portrait.js is listed in .gitignore so your photo is never committed by accident.

const fs = require("fs");
const path = require("path");

