#!/bin/bash
# DanniOS: abre el sistema en su propia ventana de Chrome (sin pestañas ni barra de direcciones).
# Busca la versión más reciente de DanniOS.html en tu Mac. Tus datos viven en Chrome, no en este archivo.

F=""
MEM="$HOME/Library/Application Support/DanniOS"; MEMF="$MEM/ruta.txt"
pick(){ [ -f "$1" ] || return; if [ -z "$F" ] || [ "$1" -nt "$F" ]; then F="$1"; fi; }

# Ayudante de avisos: se instala (o actualiza) solo, para que el Mac te avise con DanniOS cerrado
AV_SRC="$(cd "$(dirname "$0")/../Resources" 2>/dev/null && pwd)/avisos.js"
AV_DEST="$MEM/avisos.js"; LA="$HOME/Library/LaunchAgents"; PL="$LA/local.dannios.avisos.plist"
if [ -f "$AV_SRC" ] && { [ ! -f "$PL" ] || ! cmp -s "$AV_SRC" "$AV_DEST"; }; then
  FIRST=0; [ -f "$PL" ] || FIRST=1
  mkdir -p "$MEM" "$LA" && cp "$AV_SRC" "$AV_DEST"
  cat > "$PL" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>local.dannios.avisos</string>
<key>ProgramArguments</key><array><string>/usr/bin/osascript</string><string>-l</string><string>JavaScript</string><string>$AV_DEST</string></array>
<key>StartInterval</key><integer>60</integer>
<key>RunAtLoad</key><true/>
<key>StandardErrorPath</key><string>$MEM/avisos-errores.log</string>
</dict></plist>
PLIST
  launchctl bootout "gui/$(id -u)/local.dannios.avisos" 2>/dev/null
  launchctl bootstrap "gui/$(id -u)" "$PL" 2>/dev/null || launchctl load -w "$PL" 2>/dev/null
  if [ "$FIRST" = 1 ]; then
    osascript -e 'display notification "Desde ahora tu Mac te avisará aunque DanniOS esté cerrado. Actívalo en Ajustes → Recordatorios." with title "DanniOS ✿" sound name "Glass"' >/dev/null 2>&1
  fi
fi
# revisa los avisos también al abrir la app (y así el Mac pide los permisos que falten)
if [ -f "$AV_DEST" ]; then
  ( /usr/bin/osascript -l JavaScript "$AV_DEST" >/dev/null 2>&1 & )
  launchctl print "gui/$(id -u)/local.dannios.avisos" >/dev/null 2>&1 || launchctl bootstrap "gui/$(id -u)" "$PL" 2>/dev/null || launchctl load -w "$PL" 2>/dev/null
fi

# Desde la versión 1.6 DanniOS se abre desde su dirección web (se actualiza sola y se sincroniza
# con tus otros dispositivos). Para volver al archivo local: crea el archivo «usar-archivo» en
# ~/Library/Application Support/DanniOS
WEB="https://dpalac22.github.io/DanniOs/"
if [ -f "$MEM/usar-archivo" ]; then
# 0) El archivo que elegiste la última vez, y cualquier DanniOS*.html más nuevo en esa misma carpeta
if [ -f "$MEMF" ]; then
  R=$(cat "$MEMF"); pick "$R"
  for p in "$(dirname "$R")"/*DanniOS*.html; do pick "$p"; done
fi
# 1) Spotlight: el DanniOS*.html modificado más recientemente (sin contar la Papelera)
while IFS= read -r p; do
  case "$p" in *"/.Trash/"*|*"/Library/"*) continue;; esac
  pick "$p"
done < <(mdfind -onlyin "$HOME" 'kMDItemFSName == "*DanniOS*.html"c' 2>/dev/null)

# 2) Revisar también las carpetas de siempre
for d in "$HOME/Downloads" "$HOME/Documents" "$HOME/Desktop" "$HOME/Library/Mobile Documents/com~apple~CloudDocs"; do
  for p in "$d"/*DanniOS*.html "$d"/*/*DanniOS*.html; do pick "$p"; done
done

# 3) Si aún no aparece, preguntar (solo una vez)
if [ -z "$F" ]; then
  F=$(osascript -e 'POSIX path of (choose file with prompt "No encontré DanniOS.html. Búscalo en Descargas y selecciónalo (solo te lo pregunto esta vez):" of type {"public.html"})' 2>/dev/null)
  [ -z "$F" ] && exit 0
fi
mkdir -p "$MEM" && printf '%s' "$F" > "$MEMF"

# Convertir la ruta en dirección file://
U="${F//%/%25}"; U="${U// /%20}"; U="${U//#/%23}"; U="${U//\?/%3F}"
URL="file://$U"
else
  URL="$WEB"; F="$WEB"
fi

# Abrir en ventana propia: Chrome (o, si no está, otro navegador compatible)
for ID in com.google.Chrome com.google.Chrome.beta com.brave.Browser com.microsoft.edgemac com.vivaldi.Vivaldi; do
  if open -nb "$ID" --args --app="$URL" 2>/dev/null; then exit 0; fi
done
for N in "Google Chrome" "Brave Browser" "Microsoft Edge"; do
  for D in "/Applications" "$HOME/Applications"; do
    if [ -d "$D/$N.app" ] && open -na "$D/$N.app" --args --app="$URL" 2>/dev/null; then exit 0; fi
  done
done
osascript -e 'display dialog "No logré abrir Google Chrome. DanniOS se abrirá en tu navegador normal. Si no ves tus datos, no te preocupes: siguen guardados en Chrome." buttons {"OK"} default button 1 with icon caution' >/dev/null 2>&1
open "$F"
