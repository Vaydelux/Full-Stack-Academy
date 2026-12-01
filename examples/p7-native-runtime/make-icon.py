# Generate an original synthetic RGBA PNG, no external files.
import pathlib,struct,zlib
def chunk(kind,body):
    return struct.pack(">I",len(body))+kind+body+struct.pack(">I",zlib.crc32(kind+body)&0xffffffff)
size=32
raw=b"".join(b"\0"+bytes([34,90,150,255])*size for _ in range(size))
png=b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",size,size,8,6,0,0,0))+chunk(b"IDAT",zlib.compress(raw))+chunk(b"IEND",b"")
path=pathlib.Path("tauri/icons/icon.png")
path.parent.mkdir(parents=True,exist_ok=True)
path.write_bytes(png)
