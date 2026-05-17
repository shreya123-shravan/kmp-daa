#!/bin/bash
# build-wasm.sh — Compile KMP C algorithm to WebAssembly
#
# Prerequisites:
#   - Emscripten SDK installed (https://emscripten.org/docs/getting_started/)
#   - Run: source /path/to/emsdk/emsdk_env.sh
#
# Usage:
#   ./scripts/build-wasm.sh
#
# Output:
#   public/wasm/kmp.wasm
#   public/wasm/kmp.js

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
SRC="$PROJECT_ROOT/algorithm/kmp.c"
OUT_DIR="$PROJECT_ROOT/public/wasm"

mkdir -p "$OUT_DIR"

echo "╔══════════════════════════════════════════╗"
echo "║  KMP Algorithm → WebAssembly Compiler    ║"
echo "╚══════════════════════════════════════════╝"
echo ""
echo "Source:  $SRC"
echo "Output:  $OUT_DIR/kmp.wasm"
echo ""

# Check for emcc
if ! command -v emcc &> /dev/null; then
    echo "ERROR: emcc (Emscripten) not found in PATH."
    echo ""
    echo "Install Emscripten:"
    echo "  git clone https://github.com/emscripten-core/emsdk.git"
    echo "  cd emsdk && ./emsdk install latest && ./emsdk activate latest"
    echo "  source ./emsdk_env.sh"
    echo ""
    echo "Falling back to JS implementation (same algorithm, same API)."
    exit 0
fi

echo "Compiling with Emscripten..."
echo ""

emcc "$SRC" \
    -O3 \
    -s WASM=1 \
    -s EXPORTED_FUNCTIONS='["_wasm_get_text_ptr","_wasm_get_pattern_ptr","_wasm_get_lps_ptr","_wasm_get_positions_ptr","_wasm_get_comparisons","_wasm_get_execution_time","_wasm_get_trace_ptr","_wasm_get_step_count","_wasm_get_match_count","_wasm_build_lps","_wasm_kmp_search","_wasm_naive_search","_malloc","_free"]' \
    -s EXPORTED_RUNTIME_METHODS='["ccall","cwrap","HEAPU8","HEAP32","HEAPF64"]' \
    -s ALLOW_MEMORY_GROWTH=1 \
    -s INITIAL_MEMORY=16777216 \
    -s MAXIMUM_MEMORY=268435456 \
    -s MODULARIZE=1 \
    -s EXPORT_NAME="createKMPModule" \
    -s ENVIRONMENT='web' \
    -s NO_EXIT_RUNTIME=1 \
    -s FILESYSTEM=0 \
    -s ASSERTIONS=0 \
    -s SINGLE_FILE=0 \
    --no-entry \
    -o "$OUT_DIR/kmp.js"

echo ""
echo "✓ Build complete!"
echo "  WASM: $(du -h "$OUT_DIR/kmp.wasm" | cut -f1)"
echo "  JS:   $(du -h "$OUT_DIR/kmp.js" | cut -f1)"
echo ""
echo "The WASM module is ready for browser execution."
