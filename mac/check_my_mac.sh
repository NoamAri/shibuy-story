#!/bin/bash
# What can this Mac do for AI video? Reads the hardware, ranks it, recommends settings.
# Read-only. No serial number, no account names, nothing is sent anywhere.
# Run:  bash mac/check_my_mac.sh
# A line from real-Mac medians: 5-second LTX-2.5 clip, 1024x576, Balanced (Phosphene open data, 20 Dec 2026).

s() { sysctl -n "$1" 2>/dev/null; }
CHIP="${TEST_CHIP:-$(s machdep.cpu.brand_string)}"
RAM="${TEST_RAM:-$(( $(s hw.memsize || echo 0) / 1073741824 ))}"
MODEL="$(system_profiler SPHardwareDataType 2>/dev/null | awk -F': ' '/Model Name/{print $2}')"
GPU="$(system_profiler SPDisplaysDataType 2>/dev/null | awk -F': ' '/Total Number of Cores/{print $2; exit}')"
METAL="$(system_profiler SPDisplaysDataType 2>/dev/null | awk -F': ' '/Metal/{print $2; exit}')"
CPU="$(s hw.ncpu)"; FAST="$(s hw.perflevel0.physicalcpu)"; SLOW="$(s hw.perflevel1.physicalcpu)"
OS="$(sw_vers -productVersion 2>/dev/null)"
FREE="${TEST_FREE:-$(df -g "$HOME" 2>/dev/null | awk 'NR==2{print $4}')}"; FREE="${FREE:-0}"
POWER="$(pmset -g batt 2>/dev/null | head -1 | sed "s/.*'\(.*\)'.*/\1/")"

# seconds per clip at 576p, by chip
case "$CHIP" in
  *M5\ Ultra*) T=45;;  *M5\ Max*) T=80;;   *M5\ Pro*) T=155;; *M5*) T=420;;
  *M3\ Ultra*) T=110;; *M2\ Ultra*) T=145;; *M1\ Ultra*) T=200;;
  *M4\ Max*) T=195;;   *M4\ Pro*) T=340;;  *M4*) T=810;;
  *M3\ Max*) T=250;;   *M3\ Pro*) T=420;;
  *M2\ Max*) T=255;;   *M2\ Pro*) T=500;;
  *M1\ Max*) T=360;;   *M1\ Pro*) T=690;;
  *M6\ *) T=0;;        *M6*) T=250;;
  *) T=0;;
esac

echo; echo "==== YOUR MAC ===="
echo "Model:       ${MODEL:-unknown}"
echo "Chip:        ${CHIP:-unknown}"
echo "CPU cores:   ${CPU:-?} (${FAST:-?} fast, ${SLOW:-?} efficient)"
echo "GPU cores:   ${GPU:-?}   ${METAL}"
echo "Memory:      ${RAM} GB, shared by CPU and GPU"
echo "Free disk:   ${FREE} GB"
echo "macOS:       ${OS:-?}"
echo "Power:       ${POWER:-?}"

echo; echo "==== RANK FOR AI VIDEO ===="
case "$CHIP" in *Intel*)
  echo "1/5  Intel Mac: the Mac AI tools need an Apple chip (M1 or newer). Use Google Flow in the browser."; exit 0;; esac
if   [ "$RAM" -lt 16 ]; then R="1/5  Tight: tiny 3-second clips only. Use Google Flow for video."; Q="640x384, 3 seconds"
elif [ "$RAM" -lt 24 ]; then R="2/5  Works: short clips, one at a time, close other apps."; Q="1024x576"
elif [ "$RAM" -lt 48 ]; then R="3/5  Good: everything this film needs."; Q="1024x576, up to 1280x704"
elif [ "$RAM" -lt 96 ]; then R="4/5  Very good: 720p and tests in parallel with other work."; Q="1024x576 for the duet, 1280x704 for full screen"
else R="5/5  Excellent: bigger models and 1080p."; Q="1024x576 for the duet, up to 1920x1088 for full screen"; fi
echo "$R"; echo "Best size:   $Q"
if [ "$T" -gt 0 ] && [ "$RAM" -ge 16 ]; then
  echo "Speed:       about $(( T / 60 )) min $(( T % 60 )) s for a 5-second clip (typical for this chip; less memory is slower)"
  echo "Whole film:  about $(( T * 60 / 3600 )) h $(( T * 60 % 3600 / 60 )) min of rendering for 15 clips x 4 tries"
elif [ "$RAM" -ge 16 ]; then echo "Speed:       no measurements for this chip yet"; fi

echo; echo "==== DISK ===="
if [ "$FREE" -ge 60 ]; then echo "OK: video model about 28 GB, picture model about 5 to 16 GB."
elif [ "$FREE" -ge 35 ]; then echo "Enough for the video model (28 GB). Free some space before adding a picture model."
else echo "Not enough: free up at least 35 GB first."; fi

echo; echo "==== ALREADY INSTALLED ===="
for t in brew git python3 node ffmpeg claude; do command -v $t >/dev/null 2>&1 && echo "yes  $t" || echo "no   $t"; done
for a in Blender "Draw Things" Phosphene ComfyUI LM\ Studio Ollama; do [ -d "/Applications/$a.app" ] && echo "yes  $a" || echo "no   $a"; done
echo; echo "Copy everything above and paste it to Claude."
