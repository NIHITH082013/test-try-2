
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

/* =====================================
   HYDERABADI.COM - GAME ENGINE
===================================== */

// GAME SETTINGS
let money = 50000000;
let level = 1;
let xp = 0;
let speed = 0.12;
let isDriving = false;
let weather = false;
let currentVehicle = "car";
let ownedVehicles = ["car"];
let gameStarted = false;

// HTML ELEMENTS
const cashText = document.getElementById("cash");
const levelText = document.getElementById("level");
const xpText = document.getElementById("xp");
const modeText = document.getElementById("mode");
const locationText = document.getElementById("location");
const missionText = document.getElementById("mission");
const notice = document.getElementById("notice");
const shop = document.getElementById("shop");
const shopCash = document.getElementById("shopcash");

// UPDATE HUD
function updateHUD() {
    cashText.textContent = "PAISA: ₹" + money.toLocaleString("en-IN");
    shopCash.textContent = "PAISA: ₹" + money.toLocaleString("en-IN");
    levelText.textContent = level;
    xpText.textContent = xp;
    modeText.textContent = isDriving ? "DRIVING" : "WALKING";
}

// NOTICE
function showNotice(message) {
    notice.textContent = message;
    notice.style.display = "block";

    clearTimeout(window.noticeTimer);

    window.noticeTimer = setTimeout(() => {
        notice.style.display = "none";
    }, 2500);
}

// THREE.JS SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 80, 350);

const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);

renderer.domElement.style.position = "fixed";
renderer.domElement.style.inset = "0";
renderer.domElement.style.zIndex = "0";

// LIGHTS
const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(50, 100, 50);
sunlight.castShadow = true;
scene.add(sunlight);

scene.add(new THREE.AmbientLight(0xffffff, 0.65));

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({ color: 0x57934b })
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ROAD CREATOR
function createRoad(x, z, width, depth) {
    const road = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.12, depth),
        new THREE.MeshStandardMaterial({ color: 0x30343b })
    );

    road.position.set(x, 0.07, z);
    road.receiveShadow = true;
    scene.add(road);
}

createRoad(0, 0, 500, 14);
createRoad(0, 0, 14, 500);
createRoad(0, 65, 500, 12);
createRoad(65, 0, 12, 500);
createRoad(-65, 0, 12, 500);
createRoad(0, -65, 500, 12);

// ROAD LINES
function createRoadLines() {
    for (let i = -230; i <= 230; i += 12) {
        const line = new THREE.Mesh(
            new THREE.BoxGeometry(5, 0.03, 0.25),
            new THREE.MeshBasicMaterial({ color: 0xffffff })
        );

        line.position.set(i, 0.15, 0);
        scene.add(line);
    }
}

createRoadLines();

// BUILDINGS
const buildingColors = [
    0xd9b99b,
    0xb8c6d1,
    0xd6d0c4,
    0xc49a6c,
    0x9fb3c8,
    0xe0c9a6
];

function createBuilding(x, z) {
    const height = 8 + Math.random() * 25;
    const width = 8 + Math.random() * 8;

    const building = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, width),
        new THREE.MeshStandardMaterial({
            color: buildingColors[
                Math.floor(Math.random() * buildingColors.length)
            ]
        })
    );

    building.position.set(x, height / 2, z);
    building.castShadow = true;
    building.receiveShadow = true;
    scene.add(building);

    // WINDOWS
    for (let y = 3; y < height - 1; y += 4) {
        for (let side = -1; side <= 1; side += 2) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.9, 1.2, 0.12),
                new THREE.MeshStandardMaterial({
                    color: 0x79bde8,
                    metalness: 0.2,
                    roughness: 0.3
                })
            );

            windowMesh.position.set(
                x + side * width / 2,
                y,
                z + width / 2 + 0.07
            );

            scene.add(windowMesh);
        }
    }
}

// BUILDING GENERATION
for (let x = -220; x <= 220; x += 28) {
    for (let z = -220; z <= 220; z += 28) {
        if (
            Math.abs(x) < 18 ||
            Math.abs(z) < 18 ||
            Math.abs(x - 65) < 15 ||
            Math.abs(z - 65) < 15
        ) continue;

        createBuilding(x, z);
    }
}

// PLAYER
const player = new THREE.Group();
scene.add(player);

const playerBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.6, 1.1, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x2563eb })
);

playerBody.position.y = 1.2;
playerBody.castShadow = true;
player.add(playerBody);

const playerHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xffcc99 })
);

playerHead.position.y = 2.2;
player.add(playerHead);

player.position.set(0, 0, 10);

// VEHICLE CREATOR
function createVehicle(color, x, z) {
    const vehicle = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.9, 4),
        new THREE.MeshStandardMaterial({ color })
    );

    body.position.y = 0.9;
    body.castShadow = true;
    vehicle.add(body);

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.8, 2),
        new THREE.MeshStandardMaterial({ color: 0x222222 })
    );

    roof.position.set(0, 1.65, 0);
    vehicle.add(roof);

    for (const wx of [-1, 1]) {
        for (const wz of [-1.3, 1.3]) {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.45, 0.45, 0.3, 16),
                new THREE.MeshStandardMaterial({ color: 0x111111 })
            );

            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(wx, 0.45, wz);
            vehicle.add(wheel);
        }
    }

    vehicle.position.set(x, 0, z);
    scene.add(vehicle);

    return vehicle;
}

const vehicles = {
    car: createVehicle(0xff3333, 8, 10),
    bike: createVehicle(0x2563eb, 15, 10),
    auto: createVehicle(0xffcc00, 22, 10)
};

vehicles.bike.scale.set(0.65, 0.65, 0.65);
vehicles.auto.scale.set(0.85, 0.85, 0.85);

// VEHICLE VISIBILITY
vehicles.car.visible = true;
vehicles.bike.visible = false;
vehicles.auto.visible = false;

// LANDMARKS
function createLandmark(name, x, z, color, height) {
    const building = new THREE.Mesh(
        new THREE.BoxGeometry(12, height, 12),
        new THREE.MeshStandardMaterial({ color })
    );

    building.position.set(x, height / 2, z);
    building.castShadow = true;
    scene.add(building);

    building.userData.landmark = name;
    landmarks.push(building);
}

const landmarks = [];

createLandmark("Charminar", -100, -100, 0xe8d4b0, 18);
createLandmark("Golconda Fort", 120, -120, 0x9c8060, 25);
createLandmark("HITEC City", 120, 120, 0x6699cc, 45);
createLandmark("Tank Bund", -120, 120, 0x55aacc, 15);

// COINS
const coins = [];

function createCoin(x, z) {
    const coin = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.2, 8, 20),
        new THREE.MeshStandardMaterial({
            color: 0xffd700,
            metalness: 0.7,
            roughness: 0.25
        })
    );

    coin.position.set(x, 1.5, z);
    scene.add(coin);
    coins.push(coin);
}

for (let i = 0; i < 35; i++) {
    createCoin(
        Math.random() * 350 - 175,
        Math.random() * 350 - 175
    );
}

// MOVEMENT
const keys = {};

window.addEventListener("keydown", (event) => {
    keys[event.key.toLowerCase()] = true;

    if (event.key.toLowerCase() === "f") {
        toggleVehicle();
    }

    if (event.key.toLowerCase() === "b") {
        openShop();
    }

    if (event.key === "Escape") {
        closeShop();
    }

    if (event.key === "`") {
        showNotice("Cheat codes are disabled in this version!");
    }
});

window.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

// VEHICLE ENTER / EXIT
function toggleVehicle() {
    if (!isDriving) {
        const vehicle = vehicles[currentVehicle];

        if (player.position.distanceTo(vehicle.position) < 8) {
            isDriving = true;
            player.visible = false;
            vehicle.visible = true;
            showNotice("You entered your vehicle!");
        } else {
            showNotice("Move closer to your vehicle first!");
        }
    } else {
        isDriving = false;

        const vehicle = vehicles[currentVehicle];

        player.position.copy(vehicle.position);
        player.position.x += 3;

        player.visible = true;
        showNotice("You exited your vehicle!");
    }

    updateHUD();
}

// MOVEMENT FUNCTION
function movePlayer() {
    const activeObject = isDriving
        ? vehicles[currentVehicle]
        : player;

    let movement = speed;

    if (keys["shift"]) {
        movement *= 2;
    }

    if (keys["w"]) activeObject.position.z -= movement;
    if (keys["s"]) activeObject.position.z += movement;
    if (keys["a"]) activeObject.position.x -= movement;
    if (keys["d"]) activeObject.position.x += movement;

    activeObject.position.x = THREE.MathUtils.clamp(
        activeObject.position.x, -240, 240
    );

    activeObject.position.z = THREE.MathUtils.clamp(
        activeObject.position.z, -240, 240
    );

    if (keys[" " ] && !isDriving) {
        player.position.y = 1;
    } else if (!isDriving) {
        player.position.y = 0;
    }
}

// CAMERA
function updateCamera() {
    const target = isDriving
        ? vehicles[currentVehicle].position
        : player.position;

    const cameraOffset = new THREE.Vector3(0, 8, 12);

    camera.position.copy(target).add(cameraOffset);
    camera.lookAt(target.x, target.y + 1, target.z);
}

// COIN COLLECTION
function collectCoins() {
    const activeObject = isDriving
        ? vehicles[currentVehicle]
        : player;

    coins.forEach((coin) => {
        if (!coin.visible) return;

        if (activeObject.position.distanceTo(coin.position) < 3) {
            coin.visible = false;
            money += 50;
            xp += 10;

            showNotice("+₹50 PAISA | +10 XP");
            updateHUD();
            checkLevel();
        }
    });
}

// LEVEL SYSTEM
function checkLevel() {
    while (xp >= level * 100) {
        xp -= level * 100;
        level++;
        showNotice("LEVEL UP! LEVEL " + level);
    }

    updateHUD();
}

// LANDMARK DISCOVERY
function discoverLandmarks() {
    const activeObject = isDriving
        ? vehicles[currentVehicle]
        : player;

    landmarks.forEach((landmark) => {
        if (activeObject.position.distanceTo(landmark.position) < 15) {
            const name = landmark.userData.landmark;

            if (!landmark.userData.discovered) {
                landmark.userData.discovered = true;
                money += 300;
                xp += 50;

                missionText.textContent = "Mission Complete: " + name;
                showNotice("Discovered " + name + "! +₹300");
                checkLevel();
            }
        }
    });
}

// SHOP
function openShop() {
    shop.style.display = "flex";
}

function closeShop() {
    shop.style.display = "none";
}

document.getElementById("shopBtn").onclick = openShop;
document.getElementById("closeShop").onclick = closeShop;

document.querySelectorAll("[data-buy]").forEach((button) => {
    button.addEventListener("click", () => {
        const type = button.dataset.buy;

        const prices = {
            car: 10000,
            bike: 5000,
            auto: 2500
        };

        if (ownedVehicles.includes(type)) {
            showNotice("You already own this vehicle!");
            return;
        }

        if (money < prices[type]) {
            showNotice("Not enough PAISA!");
            return;
        }

        money -= prices[type];
        ownedVehicles.push(type);
        currentVehicle = type;

        Object.keys(vehicles).forEach((name) => {
            vehicles[name].visible = name === type;
        });

        player.visible = true;
        isDriving = false;

        showNotice("You bought a " + type + "!");
        updateHUD();
    });
});

// SPEED UPGRADE
document.getElementById("upgradeBtn").onclick = () => {
    if (money >= 500) {
        money -= 500;
        speed += 0.04;

        showNotice("Speed upgraded!");
        updateHUD();
    } else {
        showNotice("Not enough PAISA!");
    }
};

// WEATHER
document.getElementById("weatherBtn").onclick = () => {
    weather = !weather;

    if (weather) {
        scene.background = new THREE.Color(0x52677d);
        scene.fog = new THREE.Fog(0x52677d, 40, 220);
        sunlight.intensity = 0.7;
        showNotice("Cloudy weather activated!");
    } else {
        scene.background = new THREE.Color(0x87ceeb);
        scene.fog = new THREE.Fog(0x87ceeb, 80, 350);
        sunlight.intensity = 2;
        showNotice("Sunny weather activated!");
    }
};

// SAVE GAME
document.getElementById("saveBtn").onclick = () => {
    const saveData = {
        money,
        level,
        xp,
        speed,
        playerPosition: player.position.toArray(),
        currentVehicle,
        ownedVehicles
    };

    localStorage.setItem("hyderabadiSave", JSON.stringify(saveData));
    showNotice("Game saved successfully!");
};

// LOAD GAME
document.getElementById("loadBtn").onclick = () => {
    const saved = localStorage.getItem("hyderabadiSave");

    if (!saved) {
        showNotice("No saved game found!");
        return;
    }

    try {
        const data = JSON.parse(saved);

        if (
            typeof data.money !== "number" ||
            !Array.isArray(data.playerPosition) ||
            data.playerPosition.length !== 3 ||
            !["car", "bike", "auto"].includes(data.currentVehicle) ||
            !Array.isArray(data.ownedVehicles)
        ) {
            throw new Error("Invalid save data");
        }

        money = data.money;
        level = data.level;
        xp = data.xp;
        speed = data.speed;

        player.position.fromArray(data.playerPosition);
        currentVehicle = data.currentVehicle;
        ownedVehicles = data.ownedVehicles.filter(
            (v) => ["car", "bike", "auto"].includes(v)
        );

        isDriving = false;
        player.visible = true;

        Object.keys(vehicles).forEach((name) => {
            vehicles[name].visible = name === currentVehicle;
        });

        updateHUD();
        showNotice("Game loaded!");
    } catch {
        showNotice("Save file could not be loaded!");
    }
};

// MINIMAP
const mapCanvas = document.getElementById("map");
const mapContext = mapCanvas.getContext("2d");

function drawMinimap() {
    const width = mapCanvas.width;
    const height = mapCanvas.height;

    mapContext.clearRect(0, 0, width, height);

    mapContext.fillStyle = "#253746";
    mapContext.fillRect(0, 0, width, height);

    mapContext.fillStyle = "#777777";
    mapContext.fillRect(0, 58, width, 14);
    mapContext.fillRect(58, 0, 14, height);

    const activeObject = isDriving
        ? vehicles[currentVehicle]
        : player;

    const mapX = width / 2 + activeObject.position.x * 0.25;
    const mapY = height / 2 + activeObject.position.z * 0.25;

    mapContext.fillStyle = "#ff3333";
    mapContext.beginPath();
    mapContext.arc(mapX, mapY, 5, 0, Math.PI * 2);
    mapContext.fill();
}

// LOCATION NAME
function updateLocation() {
    const activeObject = isDriving
        ? vehicles[currentVehicle]
        : player;

    if (activeObject.position.distanceTo(
        new THREE.Vector3(-100, 0, -100)
    ) < 25) {
        locationText.textContent = "Charminar";
    } else if (activeObject.position.distanceTo(
        new THREE.Vector3(120, 0, -120)
    ) < 25) {
        locationText.textContent = "Golconda Fort";
    } else if (activeObject.position.distanceTo(
        new THREE.Vector3(120, 0, 120)
    ) < 25) {
        locationText.textContent = "HITEC City";
    } else if (activeObject.position.distanceTo(
        new THREE.Vector3(-120, 0, 120)
    ) < 25) {
        locationText.textContent = "Tank Bund";
    } else {
        locationText.textContent = "Hyderabad City";
    }
}

// ANIMATION LOOP
function animate() {
    requestAnimationFrame(animate);

    movePlayer();
    collectCoins();
    discoverLandmarks();
    updateCamera();
    updateLocation();
    drawMinimap();

    coins.forEach((coin) => {
        if (coin.visible) {
            coin.rotation.y += 0.03;
        }
    });

    renderer.render(scene, camera);
}

// WINDOW RESIZE
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});

// START GAME
updateHUD();
animate();

showNotice("Welcome to HYDERABADI.COM!");
