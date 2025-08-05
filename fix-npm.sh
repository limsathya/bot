#!/bin/bash

echo "🔧 Resetting NPM registry to public..."
npm config set registry https://registry.npmjs.org/

echo "📦 Checking internet connection..."
wget -q --spider https://registry.npmjs.org/
if [ $? -ne 0 ]; then
    echo "❌ No internet connection or npm registry unreachable."
    exit 1
fi

echo "🧹 Cleaning npm cache..."
npm cache clean --force

echo "📁 Removing node_modules and package-lock.json..."
rm -rf node_modules package-lock.json

echo "📋 Checking dependencies..."
jq -r '.dependencies + .devDependencies | keys[]' package.json | while read pkg; do
    if ! npm view "$pkg" > /dev/null 2>&1; then
        echo "❌ Module '$pkg' not found on NPM!"
    else
        echo "✅ Module '$pkg' exists."
    fi
done

echo "🔁 Reinstalling packages..."
npm install

echo "✅ Done."
