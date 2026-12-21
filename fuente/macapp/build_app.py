import os,io,struct,shutil,subprocess,zipfile,stat
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))
APP=os.path.join(D,'out','DanniOS.app')
shutil.rmtree(os.path.join(D,'out'),ignore_errors=True)
os.makedirs(APP+'/Contents/MacOS');os.makedirs(APP+'/Contents/Resources')
im=Image.open(os.path.join(D,'icon_1024.png')).convert('RGBA')
def png(s):
    b=io.BytesIO();im.resize((s,s),Image.LANCZOS).save(b,'PNG');return b.getvalue()
ent=[(b'ic10',1024),(b'ic09',512),(b'ic14',512),(b'ic08',256),(b'ic13',256),(b'ic07',128),(b'ic12',64),(b'ic11',32),(b'icp5',32),(b'icp4',16)]
body=b''.join(t+struct.pack('>I',8+len(d))+d for t,d in ((t,png(s)) for t,s in ent))
open(APP+'/Contents/Resources/DanniOS.icns','wb').write(b'icns'+struct.pack('>I',8+len(body))+body)
open(APP+'/Contents/Info.plist','w').write('''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>DanniOS</string>
<key>CFBundleDisplayName</key><string>DanniOS</string>
<key>CFBundleIdentifier</key><string>local.dannios.abrir</string>
<key>CFBundleExecutable</key><string>DanniOS</string>
<key>CFBundleIconFile</key><string>DanniOS</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.5</string>
<key>CFBundleVersion</key><string>6</string>
<key>LSMinimumSystemVersion</key><string>10.13</string>
<key>LSUIElement</key><true/>
</dict></plist>
''')
shutil.copy(os.path.join(D,'avisos.js'),APP+'/Contents/Resources/avisos.js')
shutil.copy(os.path.join(D,'DanniOS.sh'),APP+'/Contents/MacOS/DanniOS');os.chmod(APP+'/Contents/MacOS/DanniOS',0o755)
z=os.path.join(D,'..','DanniOS-app.zip')
if os.path.exists(z):os.remove(z)
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as Z:
    for root,dirs,files in os.walk(os.path.join(D,'out')):
        for n in dirs+files:
            full=os.path.join(root,n);arc=os.path.relpath(full,os.path.join(D,'out'))
            zi=zipfile.ZipInfo(arc+('/' if os.path.isdir(full) else ''),date_time=__import__('time').localtime()[:6]);zi.create_system=3
            mode=0o40755 if os.path.isdir(full) else (0o100755 if n=='DanniOS' and 'MacOS' in root else 0o100644)
            zi.external_attr=mode<<16;zi.compress_type=zipfile.ZIP_DEFLATED
            Z.writestr(zi,b'' if os.path.isdir(full) else open(full,'rb').read())
print('zip',os.path.getsize(z))
