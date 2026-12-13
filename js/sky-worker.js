// Decode the two bundled Radiance panoramas off the render thread. The files
// are scanline RLE, in -Y +X order. Return the same linear half-float format
// as the Three RGBE loader, with no extra float copy of the large panorama.
export function decodeSky(buffer,daylight=false) {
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

  // Match the band of haze over distant geometry in the panorama itself.
  // Blend in linear radiance before quantisation, so the sky, the prefiltered
  // reflections and the sea all see the same horizon without per-frame work.
  const scale=Float32Array.from({length:256},(_,e)=>2**(e-128)/255);
  const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
  const f=new Float32Array(1), bits=new Uint32Array(f.buffer);
  const half=v=>{
    f[0]=v;
    return v<2**-14 ? v*16777216 : Math.min(31743,(bits[0]>>>13)-114688);
  };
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
    const t=(y+.5)/height;
    const mist=daylight ? .94*smooth((t-.389)/.113)*smooth((.598-t)/.082) : 0;
    if(mist>0){
      for(let x=0,j=y*width*4;x<width;x++,j+=4){
        const k=scale[row[x+width*3]]*(1-mist);
        data[j]=half(.77*mist+row[x]*k);
        data[j+1]=half(.916*mist+row[x+width]*k);
        data[j+2]=half(1.09*mist+row[x+width*2]*k);
        data[j+3]=15360;
      }
      continue;
    }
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
    const image=decodeSky(data,true);
    self.postMessage(image,[image.data.buffer]);
  };
}
