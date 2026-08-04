#!/bin/bash

# Visual Journal - Publish to Live Site
# Double-click this file to publish your changes to the internet

# Get the directory where this script is located
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Change to that directory
cd "$DIR"

# Clear the terminal
clear

echo "🌐 Publish to Live Site"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Check if there are any changes
if [[ -z $(git status -s) ]]; then
    echo "✅ No changes to publish - your site is already up to date!"
    echo ""
    echo "Press any key to close..."
    read -n 1
    exit 0
fi

# Show what's changed
echo "📝 Changes to publish:"
echo ""
git status -s
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Ask for commit message
echo "What did you change? (e.g., 'new journal: weekend in Amsterdam')"
echo ""
read -p "📝 Description: " message

# Use default message if empty
if [ -z "$message" ]; then
    message="update journal site"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🚀 Publishing to live site..."
echo ""

# Stamp a fresh version on the stylesheet/script links. Netlify caches /js/ and
# /css/ for four hours whatever our headers say, so without this a visitor can
# keep seeing the old design or an old post list after a publish.
STAMP=$(date +%Y%m%d%H%M%S)
sed -i '' -E "s/(css\/[a-z]+\.css|js\/[a-z]+\.js)\?v=[0-9]+/\1?v=$STAMP/g" index.html studio.html

# Add all changes
git add .

# Commit with message
git commit -m "$message"

# Push to GitHub
if git push; then
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "✅ SUCCESS! Your site is being deployed!"
    echo ""
    echo "⏱️  Wait 1-2 minutes, then check your live website"
    echo ""
    echo "🔄 Netlify is building and deploying your changes..."
    echo ""
else
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "❌ Something went wrong!"
    echo ""
    echo "This might mean:"
    echo "  • GitHub isn't set up yet"
    echo "  • No internet connection"
    echo ""
    echo "See MANUAL-DEPLOY-WORKFLOW.md for help"
    echo ""
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press any key to close..."
read -n 1
