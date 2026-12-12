// Each named function builds one independent visual detail in anchor-local metres.
// Use "world" for a global position or "placeId/packId" for a streamed area.
// Keep materials and parameters local so edits can be detected independently.
export const details = {
  'mv/finisterra/house': {
    porchLight({THREE,root,std}) {
      root.position.set(1.50,2.125,3.1);
      const body = new THREE.Mesh(new THREE.BoxGeometry(.10,.35,.20),std(0x322b27,.65));
      body.position.x=.05;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(.04,.24,.12),new THREE.MeshBasicMaterial({color:0xffe5ac}));
      glass.position.x=-.02;
      root.add(body,glass);
    }
  }
};
