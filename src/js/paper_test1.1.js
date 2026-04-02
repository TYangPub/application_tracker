function getTornEdge(p1, p2, limit, displacement, roughness) {
    if (limit <= 0) return [p2];

    // Find midpoint
    const midX = (p1[0] + p2[0]) / 2;
    const midY = (p1[1] + p2[1]) / 2;

    // Displace midpoint perpendicular to the line
    const nx = midX + (Math.random() - 0.5) * displacement;
    const ny = midY + (Math.random() - 0.5) * displacement;

    // Recurse with half displacement to maintain "rough rectangle" shape
    const leftSide = getTornEdge(p1, [nx, ny], limit - 1, displacement * roughness, roughness);
    const rightSide = getTornEdge([nx, ny], p2, limit - 1, displacement * roughness, roughness);

    // Unpack the nested arrays and generate the SVG drawing path
    return [...leftSide, ...rightSide];
}

function initializeTears() {
    const elements = document.querySelectorAll('.torn-paper');
    const masksContainer = document.getElementById('masksContainer');

    if (!elements.length) {
        console.error("TornPaper Error: No elements found");
        return;
    }

    if (!masksContainer) {
        console.error("TornPaper Error: SVG container missing!");
        return;
    }

    elements.forEach((el, index) => {
        const maskId = `paper-mask-${index}`;

        const corners = [
            [0.05, 0.05],
            [0.95, 0.05],
            [0.95, 0.95],
            [0.05, 0.95]
        ];

        const startDisplacement = 0.15;
        const roughness = 0.6;

        let d = `M${corners[0][0]},${corners[0][1]} `;

        const sides = [
            getTornEdge(corners[0], corners[1], 5, startDisplacement, roughness),
            getTornEdge(corners[1], corners[2], 5, startDisplacement, roughness),
            getTornEdge(corners[2], corners[3], 5, startDisplacement, roughness),
            getTornEdge(corners[3], corners[0], 5, startDisplacement, roughness)
        ];

        sides.flat().forEach(p => d += `L${p[0].toFixed(4)},${p[1].toFixed(4)} `);

        const clipPath = document.createElementNS("http://www.w3.org/2000/svg", "clipPath");
        clipPath.setAttribute("id", maskId);
        clipPath.setAttribute("clipPathUnits", "objectBoundingBox");

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", d + " Z");

        clipPath.appendChild(path);
        masksContainer.appendChild(clipPath);

        el.style.setProperty('--mask-id', `url(#${maskId})`);
        console.log(`Applied Mask ${maskId} to element ${el}`);
    });
}

document.addEventListener("DOMContentLoaded", initializeTears);
// window.addEventListener("load", initializeTears);
// initializeTears();