#!/usr/bin/env bash
# Installs the APK on the running emulator, opens it, taps through the welcome screen and saves screenshots and logs.
export LC_ALL=C.UTF-8 PYTHONUTF8=1
mkdir -p smoke
adb install -r dist/talaqa-debug.apk | tee smoke/install.txt
adb shell dumpsys package app.talaqa.english | grep -E "versionName|versionCode|android.permission.(RECORD_AUDIO|VIBRATE)" > smoke/perms.txt
adb logcat -c
adb shell am start -n app.talaqa.english/.MainActivity
sleep 15
adb exec-out screencap -p > smoke/01-launch.png

# tap_node <text> : taps the node whose text/desc contains <text>; if none, the last clickable Button on screen.
tap_node() {
  adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1
  adb pull /sdcard/ui.xml smoke/ui.xml > /dev/null 2>&1
  python3 - "$1" <<'PY'
import re, sys
xml = open('smoke/ui.xml', encoding='utf8').read()
want = sys.argv[1]
nodes = []
for m in re.finditer(r'<node [^>]*>', xml):
    n = m.group(0)
    attrs = dict(re.findall(r'([\w-]+)="([^"]*)"', n))
    b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n)
    if b: nodes.append((attrs, tuple(map(int, b.groups()))))
def center(b): return (b[0] + b[2]) // 2, (b[1] + b[3]) // 2
for a, b in nodes:
    if want in a.get('text', '') or want in a.get('content-desc', ''):
        print(*center(b)); sys.exit()
btns = [b for a, b in nodes if a.get('class') == 'android.widget.Button' and a.get('clickable') == 'true']
if btns: print(*center(btns[-1]))
PY
}
i=0
for label in "هيا نبدأ" "تخطَّ" "ابدأ" "الرئيسية"; do
  i=$((i+1))
  xy=$(tap_node "$label")
  echo "step $i: tap '$label' -> '$xy'" | tee -a smoke/steps.txt
  if [ -n "$xy" ]; then adb shell input tap $xy; fi
  sleep 4
  adb exec-out screencap -p > smoke/step-$i.png
done
adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1; adb pull /sdcard/ui.xml smoke/ui-final.xml > /dev/null 2>&1
adb logcat -d > smoke/logcat-full.txt
grep -E "Capacitor|chromium|Console|FATAL|AndroidRuntime" smoke/logcat-full.txt > smoke/logcat-app.txt
grep -c "FATAL" smoke/logcat-full.txt | tee smoke/fatal-count.txt
exit 0
