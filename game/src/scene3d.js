// scene3d.js — the low-poly 3D valley: sun, fog, two cliffs, a lighthouse,
// a bridge that grows plank by plank as words are spelled, a little walker,
// and the rack of floating letter tiles the player clicks.
import { BRIDGE_TARGET } from './scoring.js';

const BRIDGE_LENGTH = 30;
// The rack arc hangs high and peaks in the middle: the centre tile used to
// sit dead-centre behind the lantern-keeper's cone hat (the chase camera
// looks straight down that line), so its letter was hidden. The peak lifts
// the middle tiles clear of the hat while the arc still reads as one rack.
const TILE_Y = 3.0;
const TILE_ARC_LIFT = 1.0;

/** A canvas texture with one big letter on a warm wooden tile face. */
export function makeLetterTexture(letter, used) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = used ? '#8a7a5c' : '#f5d76e';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = used ? '#6b5d45' : '#b8860b';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 120, 120);
  ctx.fillStyle = used ? '#5c523f' : '#3a2a12';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter.toUpperCase(), 64, 70);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Build the whole scene once; `update` moves the walker, tiles and light. */
export function createScene(canvas, world) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffd9a0);
  scene.fog = new THREE.Fog(0xffd9a0, 18, 70);

  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 200);

  // The low sun and the soft sky light that warm the whole valley.
  const sun = new THREE.DirectionalLight(0xffe6b0, 2.4);
  sun.position.set(-12, 22, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -25;
  sun.shadow.camera.right = 25;
  sun.shadow.camera.top = 25;
  sun.shadow.camera.bottom = -25;
  scene.add(sun);
  scene.add(new THREE.AmbientLight(0xffe0c0, 0.7));
  const sunBall = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff2b0 }),
  );
  sunBall.position.set(-30, 26, -40);
  scene.add(sunBall);

  // The valley floor far below the bridge, and the two cliffs it joins.
  const valley = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.MeshLambertMaterial({ color: 0x7fb069 }),
  );
  valley.rotation.x = -Math.PI / 2;
  valley.position.y = -8;
  valley.receiveShadow = true;
  scene.add(valley);

  const cliffMat = new THREE.MeshLambertMaterial({ color: 0x8d6e63 });
  const grassMat = new THREE.MeshLambertMaterial({ color: 0x66bb6a });
  function makeCliff(z, isStart) {
    const group = new THREE.Group();
    const rock = new THREE.Mesh(new THREE.BoxGeometry(16, 9, 10), cliffMat);
    rock.position.y = -4.5;
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
    const grass = new THREE.Mesh(new THREE.BoxGeometry(16.4, 1, 10.4), grassMat);
    grass.position.y = 0.4;
    grass.receiveShadow = true;
    group.add(grass);
    group.position.z = z;
    scene.add(group);
    return group;
  }
  makeCliff(6, true);
  makeCliff(-BRIDGE_LENGTH - 6, false);

  // Pine trees and rocks scattered on both cliffs for depth.
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6d4c41 });
  const pineMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32 });
  function pine(x, z, scale) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.2, 6), trunkMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    tree.add(trunk);
    const top = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 7), pineMat);
    top.position.y = 3.4;
    top.castShadow = true;
    tree.add(top);
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);
    scene.add(tree);
  }
  pine(-5.5, 8, 1.1); pine(5.5, 9, 0.9); pine(-6, 3.5, 0.8); pine(5, -BRIDGE_LENGTH - 9, 1.2);
  pine(-5, -BRIDGE_LENGTH - 8, 1); pine(6, -BRIDGE_LENGTH - 4, 0.85); pine(-6.5, -BRIDGE_LENGTH - 11, 1.05);

  // The lighthouse at the far cliff, with a lamp that slowly turns.
  const lighthouse = new THREE.Group();
  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.5, 7, 10),
    new THREE.MeshLambertMaterial({ color: 0xfff8e1 }),
  );
  tower.position.y = 4.3;
  tower.castShadow = true;
  lighthouse.add(tower);
  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(1.28, 1.38, 1.4, 10),
    new THREE.MeshLambertMaterial({ color: 0xe53935 }),
  );
  stripe.position.y = 4.3;
  lighthouse.add(stripe);
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff176 }),
  );
  lamp.position.y = 8.2;
  lighthouse.add(lamp);
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1.4, 1.6, 10),
    new THREE.MeshLambertMaterial({ color: 0x37474f }),
  );
  roof.position.y = 9.4;
  roof.castShadow = true;
  lighthouse.add(roof);
  lighthouse.position.set(0, 0, -BRIDGE_LENGTH - 6);
  scene.add(lighthouse);
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(1.6, 9, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfff9c4, transparent: true, opacity: 0.22, side: THREE.DoubleSide }),
  );
  beam.rotation.x = Math.PI / 2;
  beam.position.set(0, 8.2, -BRIDGE_LENGTH - 10.5);
  scene.add(beam);

  // Bridge planks: one glowing plank per letter spelled, laid toward the light.
  const plankGeo = new THREE.BoxGeometry(2.6, 0.22, 1.05);
  const plankMat = new THREE.MeshLambertMaterial({ color: 0xffca28, emissive: 0x664d00 });
  const plankMatDone = new THREE.MeshLambertMaterial({ color: 0xa1887f });
  const planks = [];
  for (let i = 0; i < BRIDGE_TARGET; i += 1) {
    const plank = new THREE.Mesh(plankGeo, plankMat.clone());
    plank.position.set(0, 0, 1.5 - i * 1.22);
    plank.castShadow = true;
    plank.receiveShadow = true;
    plank.visible = false;
    scene.add(plank);
    planks.push(plank);
  }
  // Ropes along the bridge sides.
  const ropeMat = new THREE.MeshLambertMaterial({ color: 0x795548 });
  for (const side of [-1.5, 1.5]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, BRIDGE_LENGTH + 2, 6), ropeMat);
    rope.rotation.x = Math.PI / 2;
    rope.position.set(side, 1.1, -BRIDGE_LENGTH / 2 + 1);
    scene.add(rope);
  }

  // The little lantern-keeper who walks the bridge as words are spelled.
  const walker = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 1.5, 8),
    new THREE.MeshLambertMaterial({ color: 0x5e35b1 }),
  );
  body.position.y = 1.05;
  body.castShadow = true;
  walker.add(body);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 12, 12),
    new THREE.MeshLambertMaterial({ color: 0xffcc9e }),
  );
  head.position.y = 2.05;
  head.castShadow = true;
  walker.add(head);
  const hat = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 0.8, 8),
    new THREE.MeshLambertMaterial({ color: 0xff8f00 }),
  );
  hat.position.y = 2.55;
  walker.add(hat);
  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe082 }),
  );
  lantern.position.set(0.6, 1.2, 0.3);
  walker.add(lantern);
  walker.position.set(0, 0.9, 2.6);
  scene.add(walker);
  const walkerLight = new THREE.PointLight(0xffd54f, 12, 9);
  walkerLight.position.set(0.6, 1.6, 0.3);
  walker.add(walkerLight);

  // The rack: seven floating letter tiles the player clicks to spell.
  const tileGeo = new THREE.BoxGeometry(1.05, 1.05, 0.28);
  const tiles = [];
  for (let i = 0; i < 7; i += 1) {
    const mesh = new THREE.Mesh(tileGeo, new THREE.MeshLambertMaterial({ map: makeLetterTexture('A', false) }));
    mesh.castShadow = true;
    mesh.userData.tileIndex = i;
    scene.add(mesh);
    tiles.push(mesh);
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function resize() {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  let lastTilesKey = '';

  /** Move the camera, walker, planks and tiles to match the game state. */
  function update(world, time) {
    const progress = Math.min(1, world.planks / BRIDGE_TARGET);
    const walkZ = 2.6 - progress * (BRIDGE_LENGTH - 2);
    walker.position.z += (walkZ - walker.position.z) * 0.08;
    walker.position.y = 0.9 + Math.sin(time * 6) * 0.05;
    walker.rotation.y = Math.sin(time * 1.2) * 0.05;

    for (let i = 0; i < planks.length; i += 1) {
      const plank = planks[i];
      const shown = i < world.planks;
      if (plank.visible !== shown) {
        plank.visible = shown;
        if (shown) plank.material = plankMatDone;
      }
      if (shown) plank.position.y = Math.sin(time * 2 + i) * 0.02;
    }

    // Chase camera: behind and above the walker, looking toward the lighthouse.
    const camZ = walker.position.z + 8.5;
    camera.position.set(
      Math.sin(time * 0.25) * 1.2,
      5.2 + Math.sin(time * 0.4) * 0.2,
      camZ,
    );
    camera.lookAt(0, 1.6, walker.position.z - 9);
    lamp.material.color.setHex(Math.sin(time * 2) > 0 ? 0xfff176 : 0xffee58);
    beam.rotation.z = time * 0.5;
    sunBall.position.y = 26 + Math.sin(time * 0.3) * 0.6;

    // Rack tiles hover in a gentle arc in front of the camera.
    const key = world.rack.join('') + '|' + world.used.join(',');
    if (key !== lastTilesKey) {
      lastTilesKey = key;
      for (let i = 0; i < tiles.length; i += 1) {
        const used = world.used.includes(i);
        tiles[i].material.map = makeLetterTexture(world.rack[i] || '?', used);
        tiles[i].material.needsUpdate = true;
      }
    }
    for (let i = 0; i < tiles.length; i += 1) {
      const used = world.used.includes(i);
      const baseX = (i - 3) * 1.45;
      const arcLift = TILE_ARC_LIFT * (1 - Math.pow((i - 3) / 3, 2));
      tiles[i].position.set(
        baseX,
        TILE_Y + arcLift + Math.sin(time * 1.6 + i * 0.9) * 0.14 - (used ? 0.9 : 0),
        walker.position.z - 4.2,
      );
      tiles[i].rotation.y = Math.sin(time * 0.8 + i) * 0.12;
      tiles[i].rotation.x = used ? 0.5 : 0;
      tiles[i].scale.setScalar(used ? 0.85 : 1);
    }
  }

  function render(world, time) {
    update(world, time);
    renderer.render(scene, camera);
  }

  /** Which rack tile (if any) sits under a mouse click, for input.js. */
  function pickTile(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(tiles, false);
    return hits.length > 0 ? hits[0].object.userData.tileIndex : -1;
  }

  return { render, pickTile, resize };
}
