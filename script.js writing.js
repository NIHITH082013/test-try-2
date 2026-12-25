
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x83bce0);
scene.fog = new THREE.fog(0x83bce0);

const camera = new THREE.PerspectiveCamera(
    70, innerWidth / innerHeight, 0.1, 600
);

const renderer = new THREE.WebGLRenderer({ antialias: true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// LIGHTS
scene.add(new THREE.HEMIsphereLight(0xffffff, 0x637b4d, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-60, 100, 70);
sun.castShadow = true;
scene.add(sun);

const mat = color => new THREE.MeshStandardMaterial({ color });

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeomerty(600, 600),
    mat(0x568d4b)
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

//ROADS
const roadMat = mat(0x333840);

function makeRoad(x, z, w, d) {
    const road = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.12, d),
        roadMat
    );
    road.position.set(x, 0.06, z);
    scene.add(road);
}

for (let i = -240; i <= 240; i+= 80) {
    makeRoad(i, 0, 18, 520);
    makeRoad(0, i, 520, 18);
}

//BUILDINGS
const colors = [
    0xd9b995, 0xb5c9b5, 0xc7b7a3,
    0xb6c5c9, 0xe1cba9
];

function makeBuilding(x, z) {
    const w = 12 + Math.random() * 12;
    const d = 12 + Math.random() * 12;
    const h = 12 + Math.random() * 42;

    const b = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        mat(colors[Math.floor(Math.random() * colors.length)])
    );

    b.position.set(x, h / 2, z);
    b.castshadow = true;
    scene.add(b);
}

for (let x = -240; x <= 240; x+= 40) {
  for (let z = -240; z <=240; z+= 40) {
    if (Math.abs(x % 80) < 17 && Math.abs(z % 80) < 17) continue;
    makeBuilding(x, z);
  }
}

//LANDMARKS
function landmark(x, z, color) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(19, 3, 19), mat(color)
    );
    base.position.y = 1.5;
    group.add(base);

    const tower = new THREE.Mesh(
     new THREE.BoxGeometry(13, 12, 13), mat(color)
    );
    tower.position.y = 9;
    group.add(tower);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(10, 6, 4), mat(color)
    );
    roof.position.y = 18;
    group.add(roof);

    scene.add(group);
    return group;
}

const places = [
   { name: 'charminar', x:0, z: -100, color: 0xd9b58c },
   { name: 'Golconda', x:160, z: 160, color: 0x92938a },
   { name: 'Tank Bund', x: -160, z: 80, color: 0xb6c5d1 },
   { name: 'HITEC CITY',  x: 160, z: -160, color: 0x9bb6c3 } 
];

places.forEach(p => {
    p.object = landmark(p.x, p.z, p.color);
});

//PLAYER
const player = new THREE.Group();

const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.65, 1.2, 4, 8),
    mat(0x2374df)
);
body.position.y = 1.5;
player.add(body);
player.position.set(5, 0, 0);
scene.add(player);

//VECHILES
const vehicles= [];
let currentVechile = null;
let boost = 100;

function makeVechile(type, x, z, color) {
    const group = new THREE.Group();
    const bike = type === 'bike';
    const auto = type === 'auto';

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(
          bike ? 1.3 : auto ? 2.3 : 3,
          1,
          bike ? 3 : auto ? 3 : 5
        ),
        mat(color)
    );
    base.position.y = 1;
    group.add(base);

    if (!bike) {
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(auto ? 2 : 3, 1.2, 2.4),
        mat(0x8ac7d5)
      );
      cabin.position.set(0, 2, -0.1);
      group.add(cabin);
    }

    const wheels = [];
    const positins = bike
      ? [[0, 0.55, 1.1], [0, 0.55, -1.1]]
      : [[-1, 0.5, 1.5], [1, 0.5, 1.5],
         [-1, 0.5, -1.5], [1, 0.5, -1.5]];

   positions.forEach(p => {
     const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.48, 0.3, 14),
        mat(0x151515)
     );
     wheel.rotation.z = Math.PI / 2;
     wheel.position.set(...p);
     group.add(wheel);
     wheels.push(wheel);
   });
 
   group.position.set(x, 0, z);
   scene.add(group);

   const v = { group, wheels, type, speed: 0 };
   vechiles. push(v);
   return v;
}

makeVehicle('car', 0, 5, 0xd82c37);
makeVechile('bike', -80, 5, 0x286cda);
makeVechile('auto', 80, 5, 0xd5ad27);

//TRAFFIC
const traffic = [];
for (let i = 0; i < 8; i++) {
    const v = makeVechile(
        'car', -200 + Math.random() * 400,
        -190 + Math.random() * 380, 0xeeeeee
    );
    v.speed = 5 + Math.random() * 4;
    traffic.push(v);
}

//GAME STATE
let money = 500;
let xp = 0;
let level = 1;
let missionIndex = 0;
let jumpY = 0;
let jumpspeed = 0;
let weather = false;
const keys = {};
const coins =[];

//COINS
for (let i = 0; i < 20; i++) {
    const coin = new THREE.Mesh(
        new THREE.TorusGeometry(1, 0.22, 8, 16),
        mat(0xffd33d)
    );
    coin.position.set(
    -200 + Math.random() * 400,
    1.5
    -200 + Math.random() * 400
    );
    scene.add(coin);
    coins.push(coin);
}

// UI
function notice(message) {
    const el = document.getElementByID('notice');
    el.textContent = message;
    el.style.display = 'block';
    clearTimeout(notice.timer);
    notice.timer = setTimeout(() => el.style.display = 'none', 2500);
}

function updateHUD() {
    document.getElementById('cash').textContent = 'KASU: ₹' + money;
    document.getElementById('xp').textContent = xp;
    document.getElementById('level').textContent = level;
    document.getElementById('mode').textContent =
      currentVechile ? 'Driving: ' + currentVechile.type : 'Walking';
    document.getElementyById('location').textContent = getLocation();
    document.getElementyById('shopcash').textContent = 'KASU: ₹' + money;
}

function getLocation() {
    const p = currentVechile ? currentVechile.group.position : player.position;
    for (const place of places) {
        if (Math.hypot(p.x - place.x, p.z - place.z) < 35) {
            return place,name;
        }
    }
    return 'Hyderabad City' ;
}

//VECHILE
function toggleVechile() {
    if (currentVechile) {
        player.position.copy(currentVechile.group.position);
        player.position.x +=4;
        player.visible = true;
        currentVechile = null;
        notice('Exited vechile');
    } else {
        let nearest = null;
        let distance = 8;

        vechile.forEach(v => {
            const d = player.position.distanceTo(v.group.position);
            if (d < distance) {
                nearset = v;
                distance = d;
            }
        });

        if (nearest) {
          currentVechile = nearest;
          player.visible = false;
          notice('Entered ' + nearest.type);
        } else {
            notice('Walk closer to a vehile!');
        }
    }
    updateHUD();
}

//MISSIONS
const missions = [
    ...places.map(p => ({
        name: 'discover' +p.name,
        x: p.x, z: p.z, reward: 300
    }))
];

function starMission() {
    const m = missions[missionIndex];
    document.getElementById('mission').textContent =
     m ? 'Mission: ' + m.name : 'All missions completed!';
}

function checkMission() {
    const m = missions[missionIndex];
    if (!m) return;

    const p = currentVechile ? currentVechile.group.position : player.position;

    if (Math.hypot(p.x - m.x, p.z - m.z) < 14) {
        money += m.reward;
        xp += 100;
        missionIndex++;
        if (xp >= level * 300) level++;
        notice('MISSION COMPLETE! +₹' + m.reward);
        startMission();
        updateHUD();
    }
}

// COINS
function checkCoins() {
  const p = currentVechile ? currentVechile.group.position : player.position;

  for (let i = coins.length - 1; i>=0; i--) {
     if (p.distanceTo(coins[i].position) < 4) {
          scene.remove(coins[i]);
          coins.splice(i, 1);
          money += 50;
          xp += 10;
          notice('+50 KASU!');
          updateHUD();
        }
    }
}

//SHOP
function openShop() {
    document.getElementById('shop').style.display = 'flex';
}
function closeShop() {
    document.getElementById('shop').style.display = 'none';
}

function buyVechile(type) {
    const prices = { car: 1000, bike: 700, auto: 500 };
    if (money < prices[type]) {
        notice('Not enough KASU!');
        return;
    }
    money -= prices[type];
    makeVechile(type, player.position.x + 8, player.position.z + 8, 0x238bdb);
    notice('New ' + type + 'purchased!');
    updateHUD();
}

function upgradeSpeed() {
    if (money < 300) {
        notice('Not enough KASU!');
        return;
    }
    money -= 300;
    boost += 0.3;
    notice('Speed upgraded!');
    updateHUD();
}

// SAVE AND LOAD
function saveGame() {
    const p = currentVehile ? currentVechile.group.position : player.position;
    localStorage.setItem('hyderabadiSave', JSON.stringify({
        x: p.x, z: p.z, money, xp, level, missionIndex, boost
    }));
    notice('Game saved!');
}

function loadGame() {
    const data = JSON.parse(localStorage.getItem('hyderabadiSave') || 'null');
    if (!data) {
        notice('No saved game found');
        return;
    }
    player.position.set(data.x, 0, data.z);
    player.visible = true;
    currentVechile = null;
    money = data.money;
    xp = data.xp;
    level = data.xp;
    missionIndex = data.missionIndex;
    boost = data.boost;
    startMission();
    updateHUD();
    notice('Game loaded!');
}

// WEATHER
function toggleWeather() {
    weather = !weather;
    scene.background.set(weather ? 0x526577 : 0x83bce0);
    scene.fog.color.copy.copy(scene.background);
    sun.intensity = weather ? 0.7 : 2;
    notice(weather ? 'Cloudy weather!' : 'Sunny weather!');
}

// CHEATS
function cheat() {
    const code = prompt('Enter cheat code:');
    if(!code) return;

    if(code.toUpperCase() === 'HYDERA100') {
        money += 10000;
        notice('+10000 KASU!');
    } else if (code.toUpperCase() === 'FASTCITY') {
        boost = 3;
        notice('SUPER SPEED!');
    } else if (code.toUpperCase() === 'LEVELUP') {
        level++;
        xp += 300;
        notice('LEVEL UP!');
    } else {
        notice('Invalid code!');
    }
    updateHUD();
}

// KEYBOARD
addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;

  if (e.key.toLowerCase() === 'e') toggleVechile();
  if (e.key.toLowerCase() === 'b') openShop();
  if (e.key.toLowerCase() === 'c') cheat();
  if (e.key.toLowerCase() === 'm') startMission();
});

addEventListener('keyup', e=> {
    keys[e.key.toLowerCase()] = false;
});

// BUTTON EVENTS
document.getElementById('vechileBtn').onclick = toggleVechile;
document.getElementById('shopBtn').onclick = openShop;
document.getElementById('closeShop').onclick = closeShop;
document.getElementById('saveBtn').onclick = saveGame;
document.getElementById('loadBtn').onclick = loadGame;
document.getElementById('weatherBtn').onclick = toggleWeather;
document.getElementById('upgradeBtn').onclick = upgradeSpeed;

document.querySelectorAll('[data-buy]').foeEach(button => {
    button.onclick = () => buyVechile(button.dataset.buy);
});

// MINI MAP
const canvas = document.getElementById('map');
const ctx = canvas.getContext('2d');

function drawMap() {
    ctx.fillStyle =' #17232d' ;
    ctx.fillRect(0, 0, 130, 130);
    ctx.strokeStyle = '#75838b';
    ctx.lineWidth = 4;

    for (let i = 5; i < 130; i += 26) {
        ctx.beginPath();
        ctx.moveTO(i, 0);
        ctx.lineTo(i, 130);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(130, i);
        ctx.stroke();
    }

    places.forEach(p => {
        ctx.fillstyle = '#ffcc4c';
        ctx.fillrect(65 + p.x / 4.5, 65 + p.z / 4.5, 6, 6);
    });

    const p = currentVechile ? currentVehile.group.position : player.position;
    ctx.fillstyle = '#48e99b';
    ctx.beginPath();
    ctx.arc(65 + p.x / 4.5, 65 + p.z / 4.5, 4, 0, Math.PI * 2);
    ctx.fill();
}

// ANIMATION
const clock = new THREE.Clock();
const cameraOffset = new THREE.Vector3(0, 9, 15);

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.04);

    if (currentVechile) {
      const acceleration = keys.shift ? 30 * boost : boost;

      if (keys.w) currentVechile.speed -= accleration * dt;
      if (keys.s) currentVechile.speed += acceleration * dt;

      currentVechile.speed *= Math.pow(0.97, dt * 60);
      currentVechile.speed = THREE.MathUtils.clamp(
        currentVechile.speed, -15 * boost, 32 * boost
      );

      const direction = currentVechile.speed > 0 ? 1 : -1;
      if (keys.a) currentVechile.group.rotation.y += direction * 1.8 * dt;
      if (keys.d) currentVechile.group.rotation.y -= direction * 1.8 * dt;

      currentVechile.group.translateZ(currentVechile.speed * dt);
      currentVechile.wheels.forEach(w => w.rotation.x += currrentVechile.speed * dt);
    } else {
      const move = 10 * dt;
      if (keys.a) player.rotation.y += 2.4 * dt;
      if (keys.d) player.rotation.y -= 2.4 * dt;
      if (keys.w) plater.translateZ(-move);
      if (keys.s) player.translateZ(move);

      if (keys[''] && jumpY === 0) jumpSpeed = 0.22;
      if (jumpY > 0 || jumpSpeed > 0) {
        jumpY += jumpSpeed;
        jumpSpeed -= 0.012;
        if (jumpY < 0) {
            jumpY = 0;
            jumpSpeed = 0;
        }
        player.position.y = jumpY;
      }
    }
      
    traffic.forEach(t =>  {
        t.group.position.z += t.speed * dt;
        if (t.group.position.z > 250) t.group.position.z = -250;
    });

    coins.forEach(c => c.rotation.y += dt * 2);

    checkMission();
    checkCoins();

    const target = currentVechile ? currentVechile.group : player;
    const offset = cameraOffset.clone();
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), target.rotation.y);

    camera.position.lerp(target.position.clone().add(offset), 0.09);
    camera.lookAt(target.position.x, target.position.y +1, target.position.z);

    drawMap();
    renderer.render(scene, camera);
}

startMission();
updateHUD();
animate();

addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});
