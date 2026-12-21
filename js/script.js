
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';



// =====================================
// 1. 取得 HTML 容器
// =====================================

const viewer = document.getElementById("viewer");


// =====================================
// 2. 建立 Scene
// =====================================

const scene = new THREE.Scene();

scene.background = null;


// =====================================
// 3. 建立 Camera
// =====================================

const camera = new THREE.PerspectiveCamera(
    35,
    1,
    0.1,
    1000
);

camera.position.set(0, 0, 4.5);


// =====================================
// 4. 建立 Renderer
// =====================================

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});

renderer.setClearColor(0x000000, 0);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.NoToneMapping;

viewer.appendChild(renderer.domElement);


// =====================================
// 5. 平光照明
// =====================================

const ambientLight = new THREE.AmbientLight(
    0xffffff,
    1.5
);

scene.add(ambientLight);


const hemisphereLight = new THREE.HemisphereLight(
    0xffffff,
    0xffffff,
    0.8
);

scene.add(hemisphereLight);


// =====================================
// 6. 模型旋轉群組
// =====================================

const modelGroup = new THREE.Group();

scene.add(modelGroup);


// =====================================
// 7. 載入 GLB 模型
// =====================================

const loader = new GLTFLoader();

loader.load(

    './models/rabbit.glb',

    function(gltf) {

        const model = gltf.scene;

        // 計算模型原始範圍
        const box = new THREE.Box3().setFromObject(model);

        // 計算模型中心
        const center = box.getCenter(
            new THREE.Vector3()
        );

        // 將模型移到中心
        model.position.y -= 1.1;
        modelGroup.add(model);

        // 計算模型尺寸
        const size = box.getSize(
            new THREE.Vector3()
        );

        const maxDimension = Math.max(
            size.x,
            size.y,
            size.z
        );

        // 自動縮放模型
        if (maxDimension > 0) {

            const scale = 2 / maxDimension;

            model.scale.setScalar(scale);

        }

        // 加入場景
        modelGroup.add(model);

        console.log("GLB 模型載入成功！");

    },

    function(xhr) {

        if (xhr.total > 0) {

            console.log(
                "模型載入進度：" +
                (xhr.loaded / xhr.total * 100).toFixed(0) +
                "%"
            );

        }

    },

    function(error) {

        console.error("GLB 載入失敗：", error);

        viewer.innerHTML =
            '<div style="padding:30px;color:#cc3333;">' +
            '模型載入失敗，請檢查 GLB 檔案路徑。' +
            '</div>';

    }

);


// =====================================
// 8. 滑鼠拖曳旋轉
// =====================================

let isDragging = false;

let previousX = 0;

let rotationY = 0;


// 180 度旋轉限制
const minRotation = -Math.PI ;
const maxRotation = Math.PI ;


// 滑鼠靈敏度
const dragSpeed = 0.008;


// 自動旋轉
const autoSpeed = 0.005;

let autoDirection = 1;


renderer.domElement.addEventListener(
    "pointerdown",

    function(event) {

        isDragging = true;

        previousX = event.clientX;

        renderer.domElement.setPointerCapture(
            event.pointerId
        );

    }
);


renderer.domElement.addEventListener(
    "pointermove",

    function(event) {

        if (!isDragging) return;

        const deltaX = event.clientX - previousX;

        previousX = event.clientX;

        rotationY += deltaX * dragSpeed;

        rotationY = THREE.MathUtils.clamp(
            rotationY,
            minRotation,
            maxRotation
        );

        modelGroup.rotation.y = rotationY;

    }
);


function stopDragging() {

    isDragging = false;

}

renderer.domElement.addEventListener(
    "pointerup",
    stopDragging
);

renderer.domElement.addEventListener(
    "pointercancel",
    stopDragging
);


// =====================================
// 9. 自動旋轉動畫
// =====================================

function animate() {

    requestAnimationFrame(animate);

    if (!isDragging) {

        rotationY += autoSpeed * autoDirection;

        if (rotationY >= maxRotation) {

            rotationY = maxRotation;

            autoDirection = -1;

        }

        if (rotationY <= minRotation) {

            rotationY = minRotation;

            autoDirection = 1;

        }

        modelGroup.rotation.y = rotationY;

    }

    renderer.render(scene, camera);

}

animate();


// =====================================
// 10. RWD 畫面尺寸調整
// =====================================

function resize() {

    const width = viewer.clientWidth;

    const height = viewer.clientHeight;

    if (width === 0 || height === 0) return;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

}

window.addEventListener("resize", resize);

resize();

