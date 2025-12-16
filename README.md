##Physics-Based Simulation of Bezier Curves**

## Project Overview
This is a light-weight interactive simulation on a web page, which draws a cubic Bézier curve simulating an elastic rope. It demonstrates custom implementation of  vector math, physics-based animation, and real-time graphics rendering in pure JavaScript using HTML5 canvas.

**Objective:** Design a mathematically correct curve which can dynamically respond to user interface actions without the use of any animation libraries.

## Key Features
* **Custom Physics Engine:** A spring and mass simulation with customizable tension and friction values.
* **Manual Mathematics:** Each and every vector math and curve calculation is done from scratch.
* **High Performance:** Render path is optimized to maintain 60+ FPS on comparable hardware.
* **Visual Debugging:** Display of tangent vector information and control point skeletons.

## Technical Implementation

### 1. Architecture
The code library consists of four modular units:
* **`Vector2D` Utility:* A utility class that provides solutions for arithmetic operations involving coordinates (addition, subtraction, scaling
* **`SpringNode` Class:** Handles physics data (position, velocity, and acceleration) for dynamic control points.
* **Math Helpers**: Pure functions used to determine cubic Bézier coordinates and derivative vectors/tangents for any time value *t*.
* **Renderer:** Main loop responsible for clearing the canvas, updating the physics and rendering the scene frame by frame.

### 2. The Mathematics
“Curve expression using an explicit Cubic Bézier formula:”
`B(t) = (1-t)³P₀ + 3(1-t)²tP₁ + 3(1-t)t²P₂ + t³P₃`

In order to better see the curvature of the curve, tangent vectors are calculated based on the first derivative `B'(t)`. The results are normalized and shown as light blue lines.

### 3. Physics Model
To obtain the "rope-like" elasticity effect, control points cannot be fixed in a static manner to the mouse. The control points obey a **Spring Damper Model** 
(Hooke's Law) as follows:
* **Tension (k):** Represents the elasticity of the spring.
* **Friction (Damping):** This decreases the velocity steadily in order to simulate friction due to air resistance and prevent the velocities from

### 4. Rendering & Optimization
* The simulation employs `requestAnimationFrame` in order to run in time with the refresh rate of the display. 
*  **Gap Prevention:** Owing to the precision limitations of floating point numbers in JavaScript, the normal loops might sometimes overlook the last pixel. A safety net is applied that will Mandatorily connect the line to the final anchor point. 

## How to Run
1. Make sure both `index.html` and `script.js` files exist in the same directory. 
2. Open `index.html` using any browser like Chrome, Edge, Firefox, etc. 3. Use your mouse on the screen to interact with the rope. 

## Design Decisions 
* **Symmetric Interaction:** When the user operates one side of the rope (P1), the system computes the opposite action on the other point of the rope (P2). Thus, the process results in a symmetric effect resembling a wave. 
* **Dark Mode UI:*: A high contrast color scheme (dark grey background, hot pink curve) was chosen for clarity.