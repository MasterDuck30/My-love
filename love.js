
// =====================================
// MANGO BASKET GAME
// =====================================

const screen1 = document.getElementById("screen1");
const screen2 = document.getElementById("screen2");
const screen3 = document.getElementById("screen3");

const basket = document.getElementById("basket");
const loadedMango = document.getElementById("loadedMango");
const projectile = document.getElementById("projectile");

const envelope = document.getElementById("envelope");
const instruction = document.getElementById("instruction");
const basketLabel = document.getElementById("basketLabel");

let pointerX = window.innerWidth / 2;
let pointerY = 100;

let shooting = false;
let gameFinished = false;


// =====================================
// CHECK ACTIVE SCREEN
// =====================================

function gameIsActive() {
    return screen1.classList.contains("active")
        && !gameFinished;
}


// =====================================
// GET MANGO STARTING POSITION
// =====================================

function getMangoOrigin() {

    const rect = loadedMango.getBoundingClientRect();

    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
    };
}


// =====================================
// AIM THE MANGO
// =====================================

function getAimAngle(x, y) {

    const origin = getMangoOrigin();

    return Math.atan2(
        y - origin.y,
        x - origin.x
    );
}


function aimMango(x, y) {

    if (!gameIsActive() || shooting) return;

    const angle = getAimAngle(x, y);

    loadedMango.style.transform =
        `translateX(-50%) rotate(${angle * 180 / Math.PI}deg)`;
}


// =====================================
// UPDATE MOUSE OR TOUCH POSITION
// =====================================

function updatePointer(x, y) {

    pointerX = x;
    pointerY = y;

    aimMango(x, y);
}


// =====================================
// FIND SCREEN EDGE
// =====================================

function getScreenEndpoint(startX, startY, dx, dy) {

    const width = window.innerWidth;
    const height = window.innerHeight;

    const distances = [];

    if (dx > 0) {
        distances.push((width - startX) / dx);
    }

    if (dx < 0) {
        distances.push((0 - startX) / dx);
    }

    if (dy > 0) {
        distances.push((height - startY) / dy);
    }

    if (dy < 0) {
        distances.push((0 - startY) / dy);
    }

    const validDistances = distances.filter(
        value => value >= 0
    );

    const distance = Math.min(...validDistances);

    return {
        x: startX + dx * distance,
        y: startY + dy * distance,
        distance: distance
    };
}


// =====================================
// CHECK IF MANGO FLIGHT HITS ENVELOPE
// =====================================

function mangoHitsEnvelope(startX, startY, dx, dy, maxDistance) {

    const rect = envelope.getBoundingClientRect();

    // Slightly enlarge the envelope hitbox
    const left = rect.left - 15;
    const right = rect.right + 15;
    const top = rect.top - 15;
    const bottom = rect.bottom + 15;

    let tMin = 0;
    let tMax = maxDistance;

    if (Math.abs(dx) < 0.0001) {

        if (startX < left || startX > right) {
            return false;
        }

    } else {

        const tx1 = (left - startX) / dx;
        const tx2 = (right - startX) / dx;

        tMin = Math.max(tMin, Math.min(tx1, tx2));
        tMax = Math.min(tMax, Math.max(tx1, tx2));
    }

    if (Math.abs(dy) < 0.0001) {

        if (startY < top || startY > bottom) {
            return false;
        }

    } else {

        const ty1 = (top - startY) / dy;
        const ty2 = (bottom - startY) / dy;

        tMin = Math.max(tMin, Math.min(ty1, ty2));
        tMax = Math.min(tMax, Math.max(ty1, ty2));
    }

    return tMax >= tMin && tMax >= 0;
}


// =====================================
// SHOOT MANGO
// =====================================

function shootMango() {

    if (!gameIsActive() || shooting) return;

    shooting = true;

    const origin = getMangoOrigin();

    const startX = origin.x;
    const startY = origin.y;

    // Direction comes from the mouse position
    const angle = getAimAngle(pointerX, pointerY);

    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    const degrees = angle * 180 / Math.PI;

    // Calculate where mango leaves the screen
    const endpoint = getScreenEndpoint(
        startX,
        startY,
        dx,
        dy
    );

    // Check the entire flight path
    const hit = mangoHitsEnvelope(
        startX,
        startY,
        dx,
        dy,
        endpoint.distance
    );


    // =================================
    // LAUNCH ANIMATION
    // =================================

    setTimeout(function() {

        // Hide mango inside basket
        loadedMango.style.opacity = "0";

        // Show flying mango
        projectile.style.display = "block";
        projectile.style.opacity = "1";

        projectile.style.left = startX + "px";
        projectile.style.top = startY + "px";

        projectile.style.transform =
            `translate(-50%, -50%) rotate(${degrees}deg)`;


        // Mango flies across the entire screen
        const duration = Math.max(
            400,
            Math.min(1400, endpoint.distance / 1.1)
        );

        const flight = projectile.animate(
            [
                {
                    left: startX + "px",
                    top: startY + "px",
                    transform:
                        `translate(-50%, -50%) rotate(${degrees}deg)`
                },
                {
                    left: endpoint.x + "px",
                    top: endpoint.y + "px",
                    transform:
                        `translate(-50%, -50%) rotate(${degrees + 360}deg)`
                }
            ],
            {
                duration: duration,
                easing: "linear",
                fill: "forwards"
            }
        );


        // =================================
        // AFTER MANGO FLIGHT
        // =================================

        flight.onfinish = function() {

            // Mango disappears outside the screen
            projectile.style.display = "none";


            // =================================
            // IF MANGO HITS ENVELOPE
            // =================================

            if (hit) {

                gameFinished = true;

                envelope.classList.add("hit");

                instruction.textContent =
                    "You got it! 💗";

                basketLabel.style.opacity = "0";
                loadedMango.style.opacity = "0";

                setTimeout(function() {

                    screen1.classList.remove("active");

                    screen2.classList.add("active");

                }, 650);

            }


            // =================================
            // IF MANGO MISSES
            // =================================

            else {

                instruction.textContent =
                    "Oops! You missed! Try again! 🥭";

                // A new mango appears in the basket
                setTimeout(function() {

                    loadedMango.style.opacity = "1";

                    shooting = false;

                    // Reset mango rotation
                    aimMango(pointerX, pointerY);

                }, 300);

            }

        };

    }, 180);

}


// =====================================
// MOUSE MOVEMENT
// =====================================

document.addEventListener("pointermove", function(event) {

    if (!gameIsActive()) return;

    updatePointer(
        event.clientX,
        event.clientY
    );

});


// =====================================
// CLICK OR TOUCH TO THROW
// =====================================

screen1.addEventListener("pointerdown", function(event) {

    if (!gameIsActive() || shooting) return;

    event.preventDefault();

    updatePointer(
        event.clientX,
        event.clientY
    );

    shootMango();

});


// =====================================
// NO BUTTON RUNS AWAY
// =====================================

const noBtn = document.getElementById("noBtn");
const buttonArea = document.getElementById("buttonArea");

let lastMove = 0;


function moveNoButton() {

    const maxX = Math.max(
        0,
        buttonArea.clientWidth - noBtn.offsetWidth
    );

    const maxY = Math.max(
        0,
        buttonArea.clientHeight - noBtn.offsetHeight
    );

    noBtn.style.left =
        Math.random() * maxX + "px";

    noBtn.style.top =
        Math.random() * maxY + "px";
}


// Detect mouse approaching NO
document.addEventListener("pointermove", function(event) {

    if (!screen2.classList.contains("active")) return;

    const rect = noBtn.getBoundingClientRect();

    const dx = Math.max(
        rect.left - event.clientX,
        0,
        event.clientX - rect.right
    );

    const dy = Math.max(
        rect.top - event.clientY,
        0,
        event.clientY - rect.bottom
    );

    const distance = Math.hypot(dx, dy);

    if (
        distance < 85 &&
        Date.now() - lastMove > 220
    ) {

        lastMove = Date.now();

        moveNoButton();

    }

});


// Mobile NO button
noBtn.addEventListener("pointerdown", function(event) {

    event.preventDefault();

    moveNoButton();

});


// Prevent NO click
noBtn.addEventListener("click", function(event) {

    event.preventDefault();

    moveNoButton();

});


// =====================================
// YES BUTTON
// =====================================

document.getElementById("yesBtn")
    .addEventListener("click", function() {

        screen2.classList.remove("active");

        setTimeout(function() {

            screen3.classList.add("active");

        }, 150);

    });


// =====================================
// INITIAL AIM
// =====================================

window.addEventListener("load", function() {

    const rect = envelope.getBoundingClientRect();

    updatePointer(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2
    );

});
