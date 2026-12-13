// Decode the two bundled Radiance panoramas off the render thread. The files
// are scanline RLE, in -Y +X order. Return the same linear half-float format
// as the Three RGBE loader, with no extra float copy of the large panorama.
export function decodeSky(buffer) {
  const bytes=new Uint8Array(buffer);
  const header=new TextDecoder().decode(bytes.subarray(0,128));
  const match=/\n-Y (\d+) \+X (\d+)\n/.exec(header);
  if (!match || !header.startsWith('#?RADIANCE\n')) throw Error('Sky header');
  const height=Number(match[1]), width=Number(match[2]);
  if (!(width>0 && height>0 && width<=2048 && height<=1024)) throw Error('Sky dimensions');
  const table=new Uint16Array(65536);
  for (let e=104;e<=152;e++) {
    const k=2**(e-128)/255;
    for (let c=1;c<256;c++) {
      const v=k*c;
      const b=Math.floor(Math.log2(v));
      table[e*256+c]=b< -14 ? v*16777216 : Math.min(31743,(b+14)*1024+v*2**(10-b));
    }
  }
  table.fill(31743,153*256);
  for (let i=153;i<256;i++) table[i*256]=0;

  let p=match.index+match[0].length;
  const row=new Uint8Array(width*4), data=new Uint16Array(width*height*4);
  for (let y=0;y<height;y++) {
    if (bytes[p++]!==2 || bytes[p++]!==2 || bytes[p++]*256+bytes[p++]!==width)
      throw Error('Sky scanline');
    for (let i=0;i<row.length;) {
      const code=bytes[p++], count=code>128 ? code-128 : code;
      const end=i+count;
      if (!count || end>row.length) throw Error('Sky run length');
      if (code>128) row.fill(bytes[p++],i,end);
      else { row.set(bytes.subarray(p,p+count),i); p+=count; }
      i=end;
    }
    if (p>bytes.length) throw Error('Sky truncated');
    for (let x=0,j=y*width*4;x<width;x++,j+=4) {
      const offset=row[x+width*3]*256;
      data[j]=table[offset+row[x]];
      data[j+1]=table[offset+row[x+width]];
      data[j+2]=table[offset+row[x+width*2]];
      data[j+3]=15360;
    }
  }
  return {width,height,data};
}

if (typeof self!=='undefined' && typeof document==='undefined') {
  self.onmessage=({data})=>{
    const image=decodeSky(data);
    self.postMessage(image,[image.data.buffer]);
  };
}
