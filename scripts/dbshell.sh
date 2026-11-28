#!/bin/sh
exec node -i -e '
const { DatabaseSync } = require("node:sqlite");
globalThis.db = new DatabaseSync("/app/data/popularity.sqlite");
console.log("Connected to /app/data/popularity.sqlite as db");
'