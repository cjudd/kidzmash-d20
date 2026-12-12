# Copied from expert-presenter slide-generator; adds Header Row to tables.
import sys, zipfile, re, shutil
src, dst = sys.argv[1], sys.argv[2]
EXT = '<a:extLst><a:ext uri="{C183D7F6-B498-43B3-948B-1728B52AA6E4}"><adec:decorative xmlns:adec="http://schemas.microsoft.com/office/drawing/2017/decorative" val="1"/></a:ext></a:extLst>'
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED)
n = 0
for item in zin.infolist():
    data = zin.read(item.filename)
    if re.match(r'ppt/slides/slide\d+\.xml$', item.filename):
        s = data.decode()
        def rep(m):
            global n; n += 1
            tag = m.group(0)
            if tag.endswith('/>'): return tag[:-2] + '>' + EXT + '</p:cNvPr>'
            return tag + EXT
        s = re.sub(r'<p:cNvPr [^>]*name="deco_\d+"[^>]*?/?>', rep, s)
        # fix: if original was <p:cNvPr ...></p:cNvPr> we inserted ext inside already
        # tables: Header Row on (style §7)
        s = s.replace('<a:tblPr/>', '<a:tblPr firstRow="1" bandRow="1"/>')
        data = s.encode()
    zout.writestr(item, data)
zout.close(); print("decorative marked:", n)
