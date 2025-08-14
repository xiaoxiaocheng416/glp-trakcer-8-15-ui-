#!/bin/bash

# Installation script for date-picker-package
# Usage: ./install.sh /path/to/your/project

if [ -z "$1" ]; then
    echo "Usage: ./install.sh /path/to/your/project"
    echo "Example: ./install.sh ~/MyApp"
    exit 1
fi

TARGET_DIR="$1/src/components/DatePicker"
CURRENT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Installing Date Picker Package..."
echo "From: $CURRENT_DIR"
echo "To: $TARGET_DIR"

# Create target directory
mkdir -p "$TARGET_DIR"

# Copy all files
cp -r "$CURRENT_DIR"/* "$TARGET_DIR/"

# Remove install script from target
rm -f "$TARGET_DIR/install.sh"

echo "✅ Date Picker Package installed successfully!"
echo ""
echo "Next steps:"
echo "1. Install dependencies (if using GlobalDateHeader):"
echo "   npx expo install @expo/vector-icons"
echo ""
echo "2. Import in your code:"
echo "   import { InfiniteDatePicker } from './src/components/DatePicker';"
echo ""
echo "3. See EXAMPLE_USAGE.tsx for usage examples"
echo "4. See MIGRATION_GUIDE.md for detailed integration instructions"