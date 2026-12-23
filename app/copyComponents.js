const fs = require('fs');
const path = require('path');

// Copy the built-in CastOre plugin (from repo root) and Desktop-only bundled plugins/configs into static/
const staticDir = path.join(__dirname, 'static');
fs.mkdirSync(staticDir, { recursive: true });

const pluginSrc = path.join(__dirname, '..', 'dxbi.plugin.js');
fs.copyFileSync(pluginSrc, path.join(staticDir, 'dxbi.plugin.js'));
console.log(`Copied: ${pluginSrc} to static/dxbi.plugin.js`);

const bundledDir = path.join(__dirname, 'bundled-plugins');
if (fs.existsSync(bundledDir)) {
    for (const file of fs.readdirSync(bundledDir)) {
        if (file.endsWith('.plugin.js') || file.endsWith('.plugin.json')) {
            const src = path.join(bundledDir, file);
            fs.copyFileSync(src, path.join(staticDir, file));
            console.log(`Copied: ${src} to static/${file}`);
        }
    }
}

if (process.argv.includes('--plugin-only')) process.exit(0);

// Copy .html and .js files from src/components/** to dist/components/**
function copyFiles(srcDir, destDir) {
    if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
    }

    const items = fs.readdirSync(srcDir);

    items.forEach(item => {
        const srcPath = path.join(srcDir, item);
        const destPath = path.join(destDir, item);

        const stat = fs.statSync(srcPath);

        if (stat.isDirectory()) {
            copyFiles(srcPath, destPath);
        } else if (stat.isFile() && !srcPath.endsWith('.ts')) {
            fs.copyFileSync(srcPath, destPath);
            console.log(`Copied: ${srcPath} to ${destPath}`);
        }
    });
}

// Copy the 'version' file from the root directory
const versionFileSrc = path.join(__dirname, 'version');
const versionFileDest = path.join(__dirname, 'dist', 'version');

if (fs.existsSync(versionFileSrc)) {
    fs.copyFileSync(versionFileSrc, versionFileDest);
    console.log(`Copied: ${versionFileSrc} to ${versionFileDest}`);
} else {
    console.log('No version file found in the root directory.');
}

const srcDir = 'src/components';
const destDir = 'dist/components';

copyFiles(srcDir, destDir);
