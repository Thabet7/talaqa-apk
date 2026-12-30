#!/usr/bin/env bash
# Installs the APK on the running emulator, opens it, taps through the welcome screen and saves screenshots and logs.
mkdir -p smoke
adb install -r dist/talaqa-debug.apk | tee smoke/install.txt
adb logcat -c
adb shell am start -n app.talaqa.english/.MainActivity
sleep 15
adb exec-out screencap -p > smoke/01-launch.png

tap_text() {
  adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1
  adb pull /sdcard/ui.xml smoke/ui.xml > /dev/null 2>&1
  python3 - "$1" <<'PY'
import re, sys
xml = open('smoke/ui.xml', encoding='utf8').read()
want = sys.argv[1]
for m in re.finditer(r'<node [^>]*>', xml):
    n = m.group(0)
    t = re.search(r'(?:text|content-desc)="([^"]*)"', n)
    b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n)
    if t and b and want in t.group(1):
        x1, y1, x2, y2 = map(int, b.groups())
        print((x1 + x2) // 2, (y1 + y2) // 2)
        break
PY
}
for label in "هيا نبدأ" "التالي" "التالي" "تخطَّ"; do
  xy=$(tap_text "$label")
  echo "tap '$label' -> '$xy'" | tee -a smoke/steps.txt
  if [ -n "$xy" ]; then adb shell input tap $xy; fi
  sleep 3
done
adb exec-out screencap -p > smoke/02-after-welcome.png
adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1; adb pull /sdcard/ui.xml smoke/ui-final.xml > /dev/null 2>&1
adb logcat -d > smoke/logcat-full.txt
grep -E "Capacitor|chromium|Console|FATAL|AndroidRuntime" smoke/logcat-full.txt > smoke/logcat-app.txt
grep -c "FATAL" smoke/logcat-full.txt | tee smoke/fatal-count.txt
exit 0
