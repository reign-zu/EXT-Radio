const { copyFileSync } = require('fs');
const { join } = require('path');

const source = join(__dirname, '..', 'node_modules', 'hls.js', 'dist', 'hls.min.js');
const destination = join(__dirname, '..', 'media', 'hls.min.js');
const license = join(__dirname, '..', 'node_modules', 'hls.js', 'LICENSE');
const licenseDestination = join(__dirname, '..', 'media', 'hls.LICENSE');

copyFileSync(source, destination);
copyFileSync(license, licenseDestination);
