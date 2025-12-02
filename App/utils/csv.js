const { parse } = require('fast-csv');

function parseCsvStream(stream) {
  return new Promise((resolve, reject) => {
    const rows = [];
    stream
      .pipe(parse({ headers: true, trim: true }))
      .on('error', reject)
      .on('data', row => rows.push(row))
      .on('end', () => resolve(rows));
  });
}

module.exports = { parseCsvStream };
