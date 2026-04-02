// To make it truly procedural on every load:
const filter = document.querySelector('feTurbulence');
if (filter) {
    filter.setAttribute('seed', Math.floor(Math.random() * 1000));
}

function generateTornPath(segments = 30, roughness = 0.042) {
    let path = "M 0.05,0.05 "; // Start slightly inset

    // Top edge (Left to Right)
    for (let i = 1; i <= segments; i++) {
        let x = 0.05 + (i / segments) * 0.9;
        let y = 0.05 + (Math.random() - 0.5) * roughness;
        path += `L ${x.toFixed(3)},${y.toFixed(3)} `;
    }
    // Right edge (Top to Bottom)
    for (let i = 1; i <= segments; i++) {
        let x = 0.95 + (Math.random() - 0.5) * roughness;
        let y = 0.05 + (i / segments) * 0.9;
        path += `L ${x.toFixed(3)},${y.toFixed(3)} `;
    }
    // Bottom edge (Right to Left)
    for (let i = 1; i <= segments; i++) {
        let x = 0.95 - (i / segments) * 0.9;
        let y = 0.95 + (Math.random() - 0.5) * roughness;
        path += `L ${x.toFixed(3)},${y.toFixed(3)} `;
    }
    // Left edge (Bottom to Top)
    for (let i = 1; i <= segments; i++) {
        let x = 0.05 + (Math.random() - 0.5) * roughness;
        let y = 0.95 - (i / segments) * 0.9;
        path += `L ${x.toFixed(3)},${y.toFixed(3)} `;
    }

    path += "Z";
    document.getElementById('procedural-path').setAttribute('d', path);
}


// More natural, "aggressive" tears
// Uses Diamond-Square algorithm --> find diagonal midpoint, then it shoots out in a perpendicular direction, rinse and repeat
// Straight line --> split in half --> displaces midpoint --> repeat recursively

/**
 * Generates a fractal "torn" edge between two points
 * @param {Array} p1 - Starting point [x, y] --> top left corner
 * @param {Array} p2 - Ending point [x, y] --> top right corner
 * @param {number} limit - Recursion depth (higher = more detail)
 * @param {number} displacement - Initial "swing" range --> how far the midpoint is displaced
 */

/** New 
 * Generates an aggressive fractal torn path
 * @param {object} baseCorners - [TL, TR, BR, BL] coordinates
 * @param {number} roughness - Higher = more jagged
 * @returns {string} SVG Path string ('M L L Z')
 */

function getTornEdge(p1, p2, limit, initialDisplacement, roughnessConstant) {
    if (limit <= 0) return [p2];

    // Find Midpoint
    const midX = (p1[0] + p2[0]) / 2;
    const midY = (p1[1] + p2[1]) / 2;

    // Displace Midpoint perpendicular to the line
    // We use a simple random offset here for web coordinates
    // these variables store the coordinates for the displaced midpoint
    // Math.random() returns a float between 0 and 1
    const nx = midX + (Math.random() - 0.5) * initialDisplacement;
    const ny = midY + (Math.random() - 0.5) * initialDisplacement;

    // Recurse with half displacement to maintain "rough rectangle" shape
    // p1, [nx, ny] --> line segment consisting of top left corner to displaced midpoint
    // [nx, ny], p2 --> line segment consisting of displaced midpoint to top right corner
    // so this is the left side of the top line (left corner to middle) and then the right side (middle to right corner)
    // the recursion follows a tree structure
    // essentially, it queues up a bunch of function calls and waits on the subsequent call to return with a value to send up the chain
    // like in the corporate ladder, the CEO asking a manager who asks a subordinate. Waits for an answer to go up the chain

    const leftSide = getTornEdge(p1, [nx, ny], limit - 1, initialDisplacement * roughnessConstant, roughnessConstant);
    const rightSide = getTornEdge([nx, ny], p2, limit - 1, initialDisplacement * roughnessConstant, roughnessConstant);

    // the "..." is the spread operator
    // Because getTonEdge() recursively calls itself, it would return a nested array
    // the spread operator unpacks the points from the recursive calls into 1 single flat array of coordinates that the SVG can read
    // ex: p1 = [0,0], p2 = [10,10]
    // midX = 5, midY = 5
    // nx, ny = [5,2]
    // getTornEdge(p1, [nx, ny], ..., ...) would return something like [[5,2]]
    // [...leftSide, ...rightSide]
    // without the spread operator, it would be somethhing like [ [[5,2]], [[10,0]] ]
    // with the spread operator, it would be something like [ [5,2], [10,0] ]
    // the returned value is an array of coordinates that make up 1 side of the "rectangle"
    return [...leftSide, ...rightSide];
}

function generateTear() {
    const corners = [
        [0.1, 0.1], // Top Left
        [0.9, 0.1], // Top Right
        [0.9, 0.9], // Bottom Right
        [0.1, 0.9], // Bottom Left
    ];

    // 'M ${x}, ${y}' is the SVG path command for "Move To"
    // it tells the SVG to move the "pen" to the specified coordinates without drawing a line
    // this is used to start the path at the top left corner
    let fullPath = `M ${corners[0][0]},${corners[0][1]} `;

    // Generate edges for all 4 sides
    const top = getTornEdge(corners[0], corners[1], 5, 0.15, 0.55);
    const right = getTornEdge(corners[1], corners[2], 5, 0.15, 0.55);
    const bottom = getTornEdge(corners[2], corners[3], 5, 0.15, 0.55);
    const left = getTornEdge(corners[3], corners[0], 5, 0.15, 0.55);

    // Unpacking the nested arrays and generating the SVG drawing path
    // ... spread operator to unpack the nested arrays
    // .forEach() is a method that iterates over an array
    // p => {} is like a for loop, for p in [array] do {}
    // earlier fullpath was defined and assigned the SVG movement command
    // Now the Line To command is added to the fullpath string
    // 'L ${x}, ${y}' is the SVG path command for "Line To"
    // it tells the SVG to draw a line from the current position to the specified coordinates
    // this is used to draw the lines connecting the corners
    // 'L' is the SVG command for "Line" or "Line To"
    // p[0].toFixed(3)
    // p is the current point
    // [0] is the x coordinate
    // [1] is the y coordinate
    // .toFixed(3) rounds the number to 3 decimal places
    [...top, ...right, ...bottom, ...left].forEach(p => {
        fullPath += `L ${p[0].toFixed(3)},${p[1].toFixed(3)} `;
    });

    // document.getElementById() searches HTML for the sepcific <path> element
    // .setAttribute('d', fullpath + "Z")
    // 'd' is the short for data, it is where the SVG path stores its instructions
    // the middle part, fullpath, is the string of commands that is physically overwriting the d attribute of the HTML element
    // "Z" is the SVG command for "Close Path"
    // it tells the SVG to draw a final line from the ucrrent position back to the first "M" coordinate
    // this ensures a closed shape (makes sure the fill works)
    document.getElementById('procedural-path').setAttribute('d', fullPath + "Z");
}

// Initialize all ".torn-paper" elements with unique masks

function initializeProceduralTears() {
    const elements = document.querySelectorAll('.torn-paper');
    const masksContainer = document.getElementById('procedural-masks-container');

    // Buffer Mesh --> define geometric buffer, inner 80% is safe & static text area
    // Procedural logic only touches outer 10%
    const bufferPercent = 0.1;
    const maxDisplacement = bufferPercent * 0.9;

    if (!elements.length || !masksContainer) {
        console.error("TornPaper Error: No elements found or SVG container missing");
        return;
    }

    elements.forEach((el, index) => {
        // Generate unique ID for this instance
        // const uniqueMaskId = 'procedural-clip-${index}';
        const uniqueMaskId = `paper-mask-${index}`;

        //  Safe Zone vertices --> Top Left, Top Right, Bottom Right, Bottom Left
        const safeCorners = [
            [bufferPercent, bufferPercent],
            [1 - bufferPercent, bufferPercent],
            [1 - bufferPercent, 1 - bufferPercent],
            [bufferPercent, 1 - bufferPercent],
        ];

        let pathCoordinates = `M ${safeCorners[0][0]},${safeCorners[0][1]}`;

        // Generate 4 unique jagged edges between safe corners
        const top = getTornEdge(safeCorners[0], safeCorners[1], 5, maxDisplacement, 0.55);
        const right = getTornEdge(safeCorners[1], safeCorners[2], 5, maxDisplacement, 0.55);
        const bottom = getTornEdge(safeCorners[2], safeCorners[3], 5, maxDisplacement, 0.55);
        const left = getTornEdge(safeCorners[3], safeCorners[0], 5, maxDisplacement, 0.55);

        [...top, ...right, ...bottom, ...left].forEach(p => {
            pathCoordinates += `L ${p[0].toFixed(3)},${p[1].toFixed(3)} `;
        });

        // Crate unique <clipPath> in the hidden SVG
        const clipPath = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
        clipPath.setAttribute('id', uniqueMaskId);
        clipPath.setAttribute("clipPathUnits", "objectBoundingBox");

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", pathCoordinates + "Z");
        clipPath.appendChild(path);
        masksContainer.appendChild(clipPath);

        // Connect generated SVG ID to the CSS variable on the element
        el.style.setProperty("--mask-id", `url(#${uniqueMaskId})`);
    };
}


// Ensure execution after DOM is ready, preferably after textures load
window.addEventListener('load', initializeProceduralTears);
generateTear();