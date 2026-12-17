/* Small, dependency-free ZIP writer (stored entries, UTF-8, CRC-32). */
(function(root) {
  function zipFiles(files) {
    const encoder = new TextEncoder(), local = [], central = [];
    let offset = 0;
    const crc32 = data => {
      let crc = -1;
      for (const byte of data) {
        crc ^= byte;
        for (let i=0;i<8;i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
      }
      return (crc ^ -1) >>> 0;
    };
    function header(size) {
      const bytes = new Uint8Array(size), view = new DataView(bytes.buffer);
      return {bytes, u16:(p,v)=>view.setUint16(p,v,true), u32:(p,v)=>view.setUint32(p,v,true)};
    }
    for (const [path, text] of Object.entries(files)) {
      const name=encoder.encode(path), data=encoder.encode(text), crc=crc32(data);
      const h=header(30); h.u32(0,0x04034b50); h.u16(4,20); h.u16(6,0x800); h.u16(12,33);
      h.u32(14,crc); h.u32(18,data.length); h.u32(22,data.length); h.u16(26,name.length);
      local.push(h.bytes,name,data);
      const c=header(46); c.u32(0,0x02014b50); c.u16(4,20); c.u16(6,20); c.u16(8,0x800); c.u16(14,33);
      c.u32(16,crc); c.u32(20,data.length); c.u32(24,data.length); c.u16(28,name.length); c.u32(42,offset);
      central.push(c.bytes,name); offset+=30+name.length+data.length;
    }
    const count=Object.keys(files).length, size=central.reduce((n,b)=>n+b.length,0), end=header(22);
    end.u32(0,0x06054b50); end.u16(8,count); end.u16(10,count); end.u32(12,size); end.u32(16,offset);
    const result=new Uint8Array(offset+size+22); let pos=0;
    for(const bytes of [...local,...central,end.bytes]) { result.set(bytes,pos); pos+=bytes.length; }
    return result;
  }
  if(typeof module!=='undefined' && module.exports) module.exports=zipFiles; else root.TinyTraceZip=zipFiles;
})(globalThis);
