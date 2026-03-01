const { execSync } = require("child_process");
const path = require("path");
const fs = require("fs-extra");

const srcDir = path.resolve(__dirname, "src");
const distDir = path.resolve(__dirname, "dist");

console.log("🔨 Building Pikpart backend...");

try {
  // Compile TypeScript
  execSync("npx tsc", { stdio: "inherit" });

  // Copy non-TS assets (views, templates, etc.) to dist
  const assetExtensions = [".html", ".ejs", ".json", ".csv"];
  const copyAssets = (src, dest) => {
    if (!fs.existsSync(src)) return;
    const entries = fs.readdirSync(src, { withFileTypes: true });
    for (const entry of entries) {
      const srcPath = path.join(src, entry.name);
      const destPath = path.join(dest, entry.name);
      if (entry.isDirectory()) {
        fs.ensureDirSync(destPath);
        copyAssets(srcPath, destPath);
      } else if (assetExtensions.some((ext) => entry.name.endsWith(ext))) {
        fs.copySync(srcPath, destPath);
      }
    }
  };

  copyAssets(srcDir, distDir);
  console.log("✅ Build complete → dist/");
} catch (err) {
  console.error("❌ Build failed:", err.message);
  process.exit(1);
}
