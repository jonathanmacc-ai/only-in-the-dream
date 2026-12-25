/* Small, deterministic surface wear and a capped, instanced leaf system. */
window.DreamEnvironmentV19 = (() => {
  function random(seed) {
    return () => { seed = Math.imul(seed, 1664525) + 1013904223 | 0; return (seed >>> 0) / 4294967296; };
  }
  function weather(image, seed = 93, amount = 8) {
    const c = document.createElement('canvas');
    c.width = image.width; c.height = image.height;
    const ctx = c.getContext('2d'); ctx.drawImage(image, 0, 0);
    const rand = random(seed), w = c.width, h = c.height;
    for (let i = 0; i < amount; i++) {
      let x = w * (.08 + rand() * .84), y = h * (.08 + rand() * .84);
      const angle = rand() * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let j = 0; j < 5; j++) {
        x += Math.cos(angle + (rand() - .5) * 1.4) * w * .024;
        y += Math.sin(angle + (rand() - .5) * 1.4) * h * .024;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#38342e80'; ctx.lineWidth = Math.max(.65, w / 700); ctx.stroke();
      ctx.lineTo(x + w * .025, y - h * .018); ctx.strokeStyle = '#4a423c55'; ctx.stroke();
    }
    for (let i = 0; i < 15; i++) {
      const x = rand() * w, y = rand() * h, r = w * (.018 + rand() * .035);
      const stain = ctx.createRadialGradient(x, y, 0, x, y, r);
      stain.addColorStop(0, '#4d443517'); stain.addColorStop(1, '#4d443500');
      ctx.fillStyle = stain; ctx.fillRect(x-r, y-r, r*2, r*2);
    }
    return c;
  }
  function leaves(THREE, parent) {
    const rand = random(72951), count = 40;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([
      0,.012,-.09, -.035,0,-.025, -.027,.003,.045, 0,0,.085,
      .03,.003,.035, .035,0,-.027, 0,.018,0
    ], 3));
    geometry.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);
    geometry.computeVertexNormals();
    const uv=[];for(let i=0;i<geometry.attributes.position.count;i++){uv.push(geometry.attributes.position.getX(i)/.08+.5,geometry.attributes.position.getZ(i)/.19+.5);}geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const leafCanvas=document.createElement('canvas');leafCanvas.width=leafCanvas.height=128;const ink=leafCanvas.getContext('2d');ink.fillStyle='#d7c490';ink.fillRect(0,0,128,128);ink.strokeStyle='#70603c';ink.lineWidth=2;ink.beginPath();ink.moveTo(64,5);ink.lineTo(64,121);ink.stroke();
    ink.globalCompositeOperation='destination-out';ink.beginPath();ink.moveTo(0,36);ink.lineTo(37,45);ink.lineTo(12,61);ink.lineTo(0,76);ink.fill();ink.beginPath();ink.ellipse(91,87,5,8,.4,0,Math.PI*2);ink.fill();
    const leafMap=new THREE.CanvasTexture(leafCanvas);leafMap.colorSpace=THREE.SRGBColorSpace;
    const batch = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({map:leafMap,alphaTest:.4,

      color: '#99804a', roughness: .98, metalness: 0, side: THREE.DoubleSide
    }), count);
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batch.castShadow = false; batch.receiveShadow = true; batch.frustumCulled = false;
    parent.add(batch);
    const dummy = new THREE.Object3D(), color = new THREE.Color();
    const items = Array.from({length: count}, (_, i) => ({
      x: -25 + rand()*50, z: i%2 ? 3.04+rand()*.13 : 11.65+rand()*.20,
      angle: rand()*Math.PI*2, phase: rand()*6.28, size: .9+rand()*.55,
      next: .8+rand()*13, start: -100, duration: 1.5+rand()*1.8, active: false,
      dx: 0, dz: 0
    }));
    items.forEach((item,i) => { color.setHSL(.07+rand()*.06,.24+rand()*.25,.20+rand()*.14); batch.setColorAt(i,color); });
    function update(time) {
      items.forEach((item, i) => {
        if (!item.active && time >= item.next) {
          item.active = true; item.start = time;
          item.dx = (.12+rand()*.45)*(rand()>.35?1:-1); item.dz = (rand()-.5)*.12;
        }
        let p = item.active ? Math.min(1,(time-item.start)/item.duration) : 0;
        const drift = p*p*(3-2*p), lift = Math.sin(p*Math.PI);
        dummy.position.set(item.x+item.dx*drift,.014+lift*lift*.035,item.z+item.dz*drift);
        dummy.rotation.set(lift*.35*Math.sin(time*7+item.phase),item.angle+drift*.8,lift*.28);
        dummy.scale.setScalar(item.size); dummy.updateMatrix(); batch.setMatrixAt(i,dummy.matrix);
        if (item.active && p===1) {
          item.x = Math.max(-26,Math.min(26,item.x+item.dx));
          item.z = Math.max(i%2?2.83:11.55,Math.min(i%2?3.18:12.03,item.z+item.dz));
          item.angle += .8; item.next = time+6+rand()*20; item.active = false; item.dx = item.dz = 0;
        }
      });
      batch.instanceMatrix.needsUpdate = true;
    }
    update(0);
    return {update, batch};
  }
  return {weather, leaves};
})();
