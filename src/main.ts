import Matter, { Mouse, MouseConstraint } from "matter-js";
import "./style.css";

const WIDTH = window.innerWidth;
const HEIGHT = window.innerHeight;

// module aliases
var Engine = Matter.Engine,
  Render = Matter.Render,
  Runner = Matter.Runner,
  Bodies = Matter.Bodies,
  Composite = Matter.Composite;

// create an engine
var engine = Engine.create(),
  world = engine.world;

// create a renderer
var render = Render.create({
  element: document.body,
  engine: engine,
  options: {
    width: WIDTH,
    height: HEIGHT,
    wireframes: false,
    showAngleIndicator: true,
    showCollisions: true,
    showDebug: true,
    hasBounds: true,
  },
});

// create two boxes and a ground
var boxA = Bodies.rectangle(400, 200, 80, 80);
var boxB = Bodies.rectangle(450, 50, 80, 80);
var boxC = Bodies.rectangle(420, 50, 80, 80);
var boxD = Bodies.rectangle(430, 50, 80, 80);
var boxE = Bodies.rectangle(490, 50, 80, 80);
var ground = Bodies.rectangle(0, HEIGHT, render.canvas.width * 2, 20, {
  isStatic: true,
  friction: 1,
  render: { fillStyle: "brown" },
});

// add all of the bodies to the world
Composite.add(world, [boxA, boxB, boxC, boxD, boxE, ground]);

// run the renderer
Render.run(render);

// create runner
var runner = Runner.create();
// run the engine
Runner.run(runner, engine);

function createWorld() {
  // see car function defined later in this file
  const scale = 0.6;
  const player = createCar(-100, 150, 250 * scale, 30 * scale, 70 * scale);
  Composite.add(world, player.car);

  // simple keyboard drive controls
  const DRIVE_SPEED = 0.2; // angular velocity applied to wheels
  const keys = { left: false, right: false };
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
  });

  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
  });
  Matter.Events.on(engine, "beforeUpdate", () => {
    if (keys.left) {
      Matter.Body.setAngularVelocity(player.wheelA, -DRIVE_SPEED);
      Matter.Body.setAngularVelocity(player.wheelB, -DRIVE_SPEED);
      Matter.Body.setAngularVelocity(player.wheelC, -DRIVE_SPEED);
    } else if (keys.right) {
      Matter.Body.setAngularVelocity(player.wheelA, DRIVE_SPEED);
      Matter.Body.setAngularVelocity(player.wheelB, DRIVE_SPEED);
      Matter.Body.setAngularVelocity(player.wheelC, DRIVE_SPEED);
    }

    // 1. Define how much of the world you want to see
    const viewWidth = WIDTH;
    const viewHeight = HEIGHT;

    // // 2. Calculate the center position (following the car chassis)
    const targetX = player.body.position.x;
    const targetY = player.body.position.y;

    // 3. Smoothly interpolate (Lerp) for a "pro" feel
    // Current bound + (Target bound - Current bound) * smoothness
    render.bounds.min.x += (targetX - viewWidth / 2 - render.bounds.min.x) * 0.1;
    render.bounds.min.y += (targetY - viewHeight / 2 - render.bounds.min.y) * 0.1;

    // 4. Update the Max bounds based on the new Min bounds
    render.bounds.max.x = render.bounds.min.x + viewWidth;
    render.bounds.max.y = render.bounds.min.y + viewHeight;
  });

  Composite.add(world, [
    // Bodies.rectangle(200, 150, 400, 20, { isStatic: true, angle: Math.PI * 0.06, render: { fillStyle: "#060a19" } }),
    Bodies.rectangle(500, 450, 650, 20, { isStatic: true, angle: -Math.PI * 0.06, render: { fillStyle: "#0b32c2ff" } }),
    Bodies.rectangle(800, HEIGHT, 600, 20, {
      isStatic: true,
      angle: Math.PI * 0.05,
      render: { fillStyle: "#19b44dff" },
    }),
  ]);

  // add mouse control
  var mouse = Mouse.create(render.canvas),
    mouseConstraint = MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2,
        render: {
          visible: false,
        },
      },
    });

  Composite.add(world, mouseConstraint);

  // keep the mouse in sync with rendering
  render.mouse = mouse;

  // fit the render viewport to the scene
  Render.lookAt(render, {
    min: { x: 0, y: 0 },
    max: { x: 800, y: 600 },
  });
}

function createCar(xx: number, yy: number, width: number, height: number, wheelSize: number) {
  var Body = Matter.Body,
    Bodies = Matter.Bodies,
    Composite = Matter.Composite,
    Constraint = Matter.Constraint;

  var group = Body.nextGroup(true),
    wheelBase = 20,
    wheelAOffset = -width * 0.6 + wheelBase,
    wheelBOffset = width * 0.6 - wheelBase,
    wheelBCOffset = -width * 0.6 + wheelBase,
    wheelCOffset = width * 0.6 - wheelBase, // center wheel
    wheelCDOffset = -width * 0.6 + wheelBase,
    wheelDOffset = width * 0.6 - wheelBase, // center wheel
    wheelYOffset = 0;

  var car = Composite.create({ label: "Car" });
  var body = Bodies.rectangle(xx, yy, width, height / 2, {
    collisionFilter: {
      group: group,
    },
    chamfer: {
      radius: height * 0.5,
    },
    density: 0.9,
  });

  var body2 = Bodies.rectangle(body.position.x + width + xx, body.position.y + height + yy, width * 2, height / 2, {
    collisionFilter: {
      group: group,
    },
    chamfer: {
      radius: height * 0.5,
    },
    density: 0.9,
  });

  var body3 = Bodies.rectangle(body2.position.x + width + xx, body.position.y + height + yy, width, height / 2, {
    collisionFilter: {
      group: group,
    },
    chamfer: {
      radius: height * 0.5,
    },
    density: 0.9,
  });

  var mainBody = Bodies.rectangle(100, 100, 100, 100, {
    // collisionFilter: { group },

    density: 1,
  });

  var wheelA = Bodies.circle(xx + wheelAOffset, yy + wheelYOffset, wheelSize, {
    collisionFilter: {
      group: group,
    },
    friction: 1,
    density: 1,
  });

  var wheelB = Bodies.circle(xx + wheelBOffset, yy + wheelYOffset, wheelSize, {
    collisionFilter: {
      group: group,
    },
    friction: 1,
    density: 1.5,
  });

  var wheelC = Bodies.circle(xx + wheelCOffset, yy + wheelYOffset, wheelSize, {
    collisionFilter: {
      group: group,
    },
    friction: 1,
    density: 1.5,
  });
  var wheelD = Bodies.circle(xx + wheelDOffset, yy + wheelYOffset, wheelSize, {
    collisionFilter: {
      group: group,
    },
    friction: 1,
    density: 1,
  });

  var axelA = Constraint.create({
    bodyB: body,
    pointB: { x: wheelAOffset, y: wheelYOffset },
    bodyA: wheelA,
    stiffness: 1,
    length: 0,
  });

  var axelB = Constraint.create({
    bodyB: body,
    pointB: { x: wheelBOffset, y: wheelYOffset },
    bodyA: wheelB,
    stiffness: 1,
    length: 0,
  });

  var axelBC = Constraint.create({
    bodyA: body,
    bodyB: body2,
    pointA: { x: wheelBCOffset, y: wheelYOffset },
    pointB: { x: wheelBCOffset - 80, y: wheelYOffset },
    stiffness: 1,
    length: 0,
  });

  var axelC = Constraint.create({
    bodyA: body2,
    pointA: { x: wheelCOffset + 80, y: wheelYOffset },
    bodyB: wheelC,
    stiffness: 1,
    length: 0,
  });

  var axelCD = Constraint.create({
    bodyA: body2,
    bodyB: body3,
    pointA: { x: wheelCOffset + 80, y: wheelYOffset },
    pointB: { x: wheelCDOffset, y: wheelYOffset },
    stiffness: 1,
    length: 0,
  });

  var axelD = Constraint.create({
    bodyA: body3,
    pointA: { x: wheelDOffset, y: wheelYOffset },
    bodyB: wheelD,
    stiffness: 1,
    length: 0,
  });

  Composite.add(car, body);
  Composite.add(car, body2);
  Composite.add(car, body3);
  Composite.add(car, wheelA);
  Composite.add(car, wheelB);
  Composite.add(car, wheelC);
  Composite.add(car, wheelD);
  Composite.add(car, axelA);
  Composite.add(car, axelB);
  Composite.add(car, axelBC);

  Composite.add(car, axelCD);
  Composite.add(car, axelC);
  Composite.add(car, axelD);

  Composite.add(car, mainBody);

  return { car, body, body2, wheelA, wheelB, wheelC, axelA, axelB, axelC } as any;
}

createWorld();
