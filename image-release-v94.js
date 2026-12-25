/* A 2048 px character image is held twice: 16 MB decoded for the page and 21 MB on the GPU.
   Safari counts both against one page limit. Drop the decoded copy after the upload and keep
   only the compressed file, which is enough to decode it again if the 3D context is lost. */
window.DreamImages=(()=>{
  const entries=[];
  function track(texture,blob,url){
    if(typeof ImageBitmap==='undefined'||!(texture.image instanceof ImageBitmap))return;
    const entry={texture,blob,url,released:false};entries.push(entry);
    const previous=texture.onUpdate;
    texture.onUpdate=t=>{
      previous?.(t);
      const image=texture.source.data;
      if(!(image instanceof ImageBitmap))return;
      texture.source.data={width:image.width,height:image.height};
      entry.released=true;image.close();
    };
  }
  async function restore(){
    for(const entry of entries){
      if(!entry.released)continue;
      const blob=entry.blob||await fetch(entry.url).then(r=>{if(!r.ok)throw Error('Could not load '+entry.url);return r.blob();});
      entry.texture.source.data=await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'});
      entry.released=false;entry.texture.needsUpdate=true;
    }
  }
  return {track,restore};
})();
