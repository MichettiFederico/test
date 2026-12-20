// Palette from the bottom of the vessel to the highlight at the free surface.
// Last two values specify the number of rising pearls and their speed in radii/s.
const recipes = {
  water:[0x057ca7,0x45deeb,0xccffff,5,.45],
  wine:[0x29032c,0xa20937,0xff7392,0,0],
  juice:[0xc53605,0xff950e,0xffe684,4,.3],
  soda:[0x311124,0x992f09,0xffbf66,48,1.7],
  milk:[0xd6bb9a,0xfff7e6,0xfffdf5,0,0],
  honey:[0x8c2705,0xff9005,0xffec7b,5,.075],
  champ:[0xbc6309,0xffce45,0xfffaca,55,1.35],
  lager:[0x923204,0xf3950e,0xfff6d7,42,1.05],
  scent:[0x991c6e,0xfe64aa,0xffdfec,3,.26],
  oil:[0x74700d,0xdfc322,0xfffb99,3,.15],
  glow:[0x064b71,0x00dc92,0xbfffd9,18,.6],
  cherry:[0x750c48,0xfa1648,0xffbbbc,52,1.6],
  moon:[0x181885,0x446aff,0xb5faff,11,.42],
  nebula:[0x321572,0xa42aea,0xff9bde,23,.49]
};

// Geometry is defined in lathe coordinates (Y along the bottle). The same plane
// clips the body and determines the two ends of every chord of the meniscus.
export function createFluid(T,parent,profile,radius,plane,kind,low=false){
  const steps=low?24:40, rows=[];
  for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j];
    const n=Math.max(1,Math.ceil((b.y-a.y)/radius*5));
    for(let k=0;k<n;k++)rows.push(new T.Vector2(a.x+(b.x-a.x)*k/n,a.y+(b.y-a.y)*k/n));
  }
  rows.push(profile.at(-1));
  const shell=new T.LatheGeometry(rows,steps);
  const colors=new T.BufferAttribute(new Float32Array(shell.attributes.position.count*3),3);
  shell.setAttribute('color',colors);
  const body=new T.MeshStandardMaterial({vertexColors:true,clippingPlanes:[plane],roughness:.16,envMapIntensity:.48});
  const volume=new T.Mesh(shell,body);
  parent.add(volume);
  const top=new T.BufferGeometry(),indices=[];
  const edges=[-1,-.95,-.79,-.65,-.59,-.48,-.17,.22,.61,.86,.95,1];
  const width=edges.length;
  const attr=()=>new T.Float32BufferAttribute(new Float32Array(rows.length*width*3),3);
  const pos=attr(),paint=attr(),norm=attr();
  top.setAttribute('position',pos);top.setAttribute('normal',norm);top.setAttribute('color',paint);
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<width-1;j++){
    const k=i*width+j;indices.push(k,k+1,k+width,k+1,k+width+1,k+width);
  }
  top.setIndex(indices);
  const lid=new T.Mesh(top,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.13,envMapIntensity:.65}));
  lid.frustumCulled=false;parent.add(lid);
  const beads=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial(),56);
  beads.frustumCulled=false;parent.add(beads);
  const dummy=new T.Object3D(),inverse=new T.Quaternion(),origin=new T.Vector3(),down=new T.Vector3();
  const deep=new T.Color(),mid=new T.Color(),rim=new T.Color(),mix=new T.Color();
  const old=new T.Vector3();
  let count,speed,offset=Infinity;
  function setStyle(id){
    const [a,b,c,n,v]=recipes[id]||recipes.water;
    deep.set(a);mid.set(b);rim.set(c);speed=v;count=low?Math.ceil(n*.6):n;
    beads.material.color.copy(rim);offset=Infinity;
    body.roughness=({milk:.5,honey:.23,juice:.28})[id]??.14;
    body.emissive.copy(mid);body.emissiveIntensity=id==='glow'?.68:.055;
    lid.material.emissive.copy(mid);lid.material.emissiveIntensity=.14;
  }
  setStyle(kind);

  function update(time){
    parent.getWorldQuaternion(inverse).invert();
    down.copy(plane.normal).applyQuaternion(inverse);
    const h=plane.distanceToPoint(parent.getWorldPosition(origin));
    const m=Math.hypot(down.x,down.z),u=m>1e-5?down.x/m:1,w=m>1e-5?down.z/m:0;
    if(old.distanceToSquared(down)>1e-9||Math.abs(h-offset)>1e-6){
      old.copy(down);offset=h;
      const points=shell.attributes.position;
      for(let i=0;i<points.count;i++){
        const depth=(h+down.x*points.getX(i)+down.y*points.getY(i)+down.z*points.getZ(i))/radius;
        mix.copy(mid).lerp(deep,Math.min(1,Math.max(0,depth*.82)));
        if(depth<.17)mix.lerp(rim,Math.min(.72,(.17-depth)*3.1));
        colors.setXYZ(i,mix.r,mix.g,mix.b);
      }
      colors.needsUpdate=true;
      for(let i=0;i<rows.length;i++){
        const {x:r,y}=rows[i];
        const d=Math.max(-r,Math.min(r,(-h-down.y*y)/Math.max(m,1e-5)));
        const half=Math.sqrt(Math.max(0,r*r-d*d));
        for(let j=0;j<width;j++){
          const k=i*width+j,l=edges[j]*half;
          const edge=j===0||j===width-1;
          const rise=edge?Math.min(.03*radius,.08*half):0;
          pos.setXYZ(k,u*(d-rise)-w*l,y,w*(d-rise)+u*l);
          norm.setXYZ(k,-down.x,-down.y,-down.z);
          // Darken the deep center, with a narrow reflected strip of sky
          // and a lighter rim where the liquid touches the glass.
          const depth=half/radius*(1-edges[j]*edges[j]);
          const stripe=j===4?.48+.16*Math.cos(y*23):0;
          mix.copy(mid).lerp(deep,depth*.58).lerp(rim,edge?.9:stripe+.09*Math.abs(edges[j]));
          paint.setXYZ(k,mix.r,mix.g,mix.b);
        }
      }
      pos.needsUpdate=norm.needsUpdate=paint.needsUpdate=true;
    }
    let visible=0;
    for(let i=0;i<count;i++){
      const row=rows[2+(i*17+Math.floor(i/3))%(rows.length-4)];
      if(row.x<radius*.6)continue;
      const a=((time*speed*(.72+i%5*.16)+i*.618)%1)*1.96+.23;
      const d=Math.cos(a)*row.x,l=(i%2?1:-1)*Math.sin(a)*row.x;
      const distance=h+down.y*row.y+m*d;
      const fizzy=speed>1;
      if(distance<radius*.035){
        if(!fizzy||m<.1)continue;
        // Bubbles reaching the surface spread along the chord before popping.
        const level=(-h-down.y*row.y)/m;
        if(Math.abs(level)>row.x*.95)continue;
        const side=Math.sqrt(row.x*row.x-level*level)*Math.sin(i*37)*.91;
        dummy.position.set(u*level-w*side,row.y,w*level+u*side);
      }else dummy.position.set(u*d-w*l,row.y,w*d+u*l);
      const scale=radius*(.019+.011*(i%4))*(fizzy?1.3:1);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();beads.setMatrixAt(visible++,dummy.matrix);
    }
    beads.count=visible;beads.instanceMatrix.needsUpdate=true;
  }
  update(0);
  return {update,setStyle,volume,lid,beads};
}
