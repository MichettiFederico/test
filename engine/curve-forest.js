// Keep nearby trees clear of both the downhill camera and the return bend.
export function forest(T,scene,track,snow){
  const samples=Array.from({length:48},(_,i)=>track.point(0,-2+(track.end+4)*i/47));
  const cones=new T.ConeGeometry(1,1,8),dummy=new T.Object3D();
  const trees=new T.InstancedMesh(cones,new T.MeshStandardMaterial(),320*3);
  const palette=snow?[0x1a505e,0x2e6675,0xb8def1]:[0x773329,0xbf5929,0xe99a3a];
  let count=0;
  for(let i=0;i<320;i++){
    const a=i*2.39996,r=2+Math.sqrt(i/320)*21,x=r*Math.cos(a),z=8+r*Math.sin(a);
    if(samples.some(p=>Math.hypot(x-p.x,z-p.z)<4.7))continue;
    const h=4+Math.sin(i*36)*2.3;
    for(let k=0;k<3;k++){
      const w=(1.6-k*.31)*h/5;
      dummy.position.set(x,-7+h*(.44+.24*k),z);
      dummy.scale.set(w,h*.72,w);dummy.rotation.y=a;dummy.updateMatrix();
      trees.setMatrixAt(count,dummy.matrix);
      trees.setColorAt(count++,new T.Color(palette[k]).multiplyScalar(.8+.2*Math.cos(i)));
    }
  }
  trees.count=count;scene.add(trees);
  const peaks=new T.InstancedMesh(cones,new T.MeshStandardMaterial({color:snow?0x8198bc:0x674850}),40);
  for(let i=0;i<40;i++){
    dummy.position.set(24*Math.cos(i),-6,8+24*Math.sin(i));
    dummy.scale.set(6,18+8*Math.sin(i*23),6);dummy.updateMatrix();peaks.setMatrixAt(i,dummy.matrix);
  }
  scene.add(peaks);
}
