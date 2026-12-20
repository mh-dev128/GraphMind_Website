// GRAPHMIND AI — interactive graph lab and visual atmosphere
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const nav=$('.navlinks'); $('.mobile-toggle')?.addEventListener('click',()=>nav.classList.toggle('open'));
const current=location.pathname.split('/').pop()||'index.html'; $$('[data-page]').forEach(a=>{if(a.dataset.page===current)a.classList.add('active')});
const revealObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObs.unobserve(e.target)}}),{threshold:.12}); $$('.reveal').forEach(e=>revealObs.observe(e));
// Animated 3D particle field. Three.js gracefully degrades to CSS background if CDN unavailable.
function initUniverse(){const host=$('#universe');if(!host||!window.THREE)return;const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,1000);camera.position.z=34;const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);host.appendChild(renderer.domElement);const group=new THREE.Group();scene.add(group);const pts=260,positions=new Float32Array(pts*3);for(let i=0;i<pts;i++){positions[i*3]=(Math.random()-.5)*68;positions[i*3+1]=(Math.random()-.5)*42;positions[i*3+2]=(Math.random()-.5)*35;}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));const mat=new THREE.PointsMaterial({color:0x9bafff,size:.075,transparent:true,opacity:.8});group.add(new THREE.Points(geo,mat));const knot=new THREE.Mesh(new THREE.IcosahedronGeometry(5,1),new THREE.MeshBasicMaterial({color:0x716eff,wireframe:true,transparent:true,opacity:.12}));knot.position.set(13,1,-9);group.add(knot);const clock=new THREE.Clock();function tick(){requestAnimationFrame(tick);let t=clock.getElapsedTime();group.rotation.y=t*.018;group.rotation.x=Math.sin(t*.12)*.025;knot.rotation.x=t*.12;knot.rotation.y=t*.17;renderer.render(scene,camera)}tick();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initUniverse);else initUniverse();
// Interactive Graph Lab — runs without external graph libraries.
const canvas = $('#graph-canvas');

if (canvas) {
    const context = canvas.getContext('2d');
    const output = $('#output');
    const startSelect = $('#start-node');
    const endSelect = $('#end-node');
    const algorithmSelect = $('#algorithm');

    const nodes = [
        { x: 0.10, y: 0.37 }, { x: 0.28, y: 0.16 },
        { x: 0.49, y: 0.20 }, { x: 0.83, y: 0.32 },
        { x: 0.12, y: 0.72 }, { x: 0.39, y: 0.51 },
        { x: 0.64, y: 0.55 }, { x: 0.87, y: 0.75 },
        { x: 0.34, y: 0.86 }, { x: 0.66, y: 0.86 }
    ];
    const edges = [
        [0, 1, 4], [1, 2, 2], [2, 3, 5], [0, 4, 3], [1, 5, 6],
        [2, 5, 1], [2, 6, 3], [3, 6, 2], [3, 7, 4], [4, 5, 2],
        [5, 6, 2], [5, 8, 4], [6, 7, 3], [6, 9, 5], [8, 9, 2]
    ];

    let visited = new Set();
    let shortestPath = new Set();
    let highlightedEdges = new Set();
    let animationToken = 0;
    let selectedStart = Number(startSelect?.value || 0);
    let draggingNode = -1;
    let canvasWidth = 0;
    let canvasHeight = 0;
    let pixelRatio = 1;

    const edgeKey = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
    const adjacency = () => {
        const graph = nodes.map(() => []);
        edges.forEach(([a, b, weight]) => {
            graph[a].push([b, weight]);
            graph[b].push([a, weight]);
        });
        return graph;
    };

    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        canvasWidth = rect.width;
        canvasHeight = rect.height;
        canvas.width = Math.round(rect.width * pixelRatio);
        canvas.height = Math.round(rect.height * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        drawGraph();
    }

    function nodePosition(index) {
        const paddingX = 34;
        const paddingY = 38;
        return {
            x: paddingX + nodes[index].x * (canvasWidth - paddingX * 2),
            y: paddingY + nodes[index].y * (canvasHeight - paddingY * 2)
        };
    }

    function drawGraph() {
        if (!context || !canvasWidth || !canvasHeight) return;
        context.clearRect(0, 0, canvasWidth, canvasHeight);

        // Subtle graph-paper background.
        context.save();
        context.strokeStyle = 'rgba(137, 153, 220, 0.07)';
        context.lineWidth = 1;
        for (let x = 0; x < canvasWidth; x += 28) {
            context.beginPath(); context.moveTo(x, 0); context.lineTo(x, canvasHeight); context.stroke();
        }
        for (let y = 0; y < canvasHeight; y += 28) {
            context.beginPath(); context.moveTo(0, y); context.lineTo(canvasWidth, y); context.stroke();
        }
        context.restore();

        edges.forEach(([a, b, weight]) => {
            const from = nodePosition(a);
            const to = nodePosition(b);
            const key = edgeKey(a, b);
            const isPath = highlightedEdges.has(key);
            const isVisited = visited.has(a) && visited.has(b);

            context.save();
            context.strokeStyle = isPath ? '#c8f36b' : isVisited ? '#55e6e0' : 'rgba(137, 157, 218, .62)';
            context.lineWidth = isPath ? 3.5 : 1.7;
            context.shadowColor = isPath ? '#c8f36b' : 'transparent';
            context.shadowBlur = isPath ? 13 : 0;
            context.beginPath();
            context.moveTo(from.x, from.y);
            context.lineTo(to.x, to.y);
            context.stroke();

            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;
            context.shadowBlur = 0;
            context.fillStyle = 'rgba(10, 16, 34, .94)';
            context.strokeStyle = 'rgba(155, 145, 255, .5)';
            context.lineWidth = 1;
            context.beginPath();
            context.roundRect(midX - 12, midY - 10, 24, 20, 7);
            context.fill();
            context.stroke();
            context.fillStyle = '#e6ecff';
            context.font = '12px ui-monospace, monospace';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText(String(weight), midX, midY + .5);
            context.restore();
        });

        nodes.forEach((node, index) => {
            const point = nodePosition(index);
            const isPath = shortestPath.has(index);
            const isVisited = visited.has(index);
            const isStart = Number(startSelect?.value || 0) === index;
            const isTarget = Number(endSelect?.value || 9) === index;
            const color = isPath ? '#c8f36b' : isVisited ? '#55e6e0' : '#9b83ff';

            context.save();
            context.shadowColor = color;
            context.shadowBlur = isPath ? 24 : 15;
            context.fillStyle = color;
            context.beginPath();
            context.arc(point.x, point.y, 13, 0, Math.PI * 2);
            context.fill();
            context.shadowBlur = 0;
            context.lineWidth = 2;
            context.strokeStyle = isStart ? '#ffffff' : isTarget ? '#ff8fbe' : 'rgba(255,255,255,.35)';
            context.stroke();
            context.fillStyle = '#09101c';
            context.font = 'bold 12px ui-monospace, monospace';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText(String(index), point.x, point.y + .5);
            context.restore();
        });
    }

    function solve(type, start, target) {
        const graph = adjacency();
        const order = [];
        const previous = Array(nodes.length).fill(-1);

        if (type === 'bfs') {
            const queue = [start];
            const seen = new Set([start]);
            while (queue.length) {
                const current = queue.shift();
                order.push(current);
                if (current === target) break;
                graph[current].forEach(([next]) => {
                    if (!seen.has(next)) {
                        seen.add(next);
                        previous[next] = current;
                        queue.push(next);
                    }
                });
            }
        } else {
            const distances = Array(nodes.length).fill(Infinity);
            const used = new Set();
            distances[start] = 0;
            for (let step = 0; step < nodes.length; step += 1) {
                let current = -1;
                for (let i = 0; i < distances.length; i += 1) {
                    if (!used.has(i) && (current === -1 || distances[i] < distances[current])) current = i;
                }
                if (current === -1 || distances[current] === Infinity) break;
                used.add(current);
                order.push(current);
                if (current === target) break;
                graph[current].forEach(([next, weight]) => {
                    const candidate = distances[current] + weight;
                    if (candidate < distances[next]) {
                        distances[next] = candidate;
                        previous[next] = current;
                    }
                });
            }
        }

        const route = [];
        if (start === target) route.push(start);
        else if (previous[target] !== -1) {
            let current = target;
            while (current !== -1) {
                route.unshift(current);
                if (current === start) break;
                current = previous[current];
            }
        }

        let cost = 0;
        for (let i = 0; i < route.length - 1; i += 1) {
            const edge = graph[route[i]].find(([next]) => next === route[i + 1]);
            if (edge) cost += edge[1];
        }
        return { order, route, cost: route.length ? cost : Infinity };
    }

    async function runAlgorithm() {
        const token = ++animationToken;
        visited.clear();
        shortestPath.clear();
        highlightedEdges.clear();
        drawGraph();

        const type = algorithmSelect?.value || 'bfs';
        const start = Number(startSelect?.value || 0);
        const target = Number(endSelect?.value || 9);
        const result = solve(type, start, target);

        if (output) output.textContent = `Running ${type.toUpperCase()}…`;
        for (const index of result.order) {
            if (token !== animationToken) return;
            visited.add(index);
            drawGraph();
            if (output) output.textContent = `Visiting node ${index}\nVisited order: ${[...visited].join(' → ')}`;
            await new Promise(resolve => window.setTimeout(resolve, 420));
        }
        if (token !== animationToken) return;

        result.route.forEach(index => shortestPath.add(index));
        for (let i = 0; i < result.route.length - 1; i += 1) {
            highlightedEdges.add(edgeKey(result.route[i], result.route[i + 1]));
        }
        drawGraph();
        if (output) {
            output.textContent += `\n\nPath: ${result.route.join(' → ') || 'No path'}\nTotal cost: ${Number.isFinite(result.cost) ? result.cost : '—'}\nVisited: ${result.order.length} nodes`;
        }
    }

    $('#run-algorithm')?.addEventListener('click', runAlgorithm);
    $('#reset-graph')?.addEventListener('click', () => {
        animationToken += 1;
        visited.clear(); shortestPath.clear(); highlightedEdges.clear();
        drawGraph();
        if (output) output.textContent = 'Ready. Choose an algorithm and run the visualization.';
    });

    [startSelect, endSelect].forEach(select => select?.addEventListener('change', drawGraph));

    function pointerPosition(event) {
        const rect = canvas.getBoundingClientRect();
        return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    function findNode(point) {
        return nodes.findIndex((node, index) => {
            const position = nodePosition(index);
            return Math.hypot(position.x - point.x, position.y - point.y) <= 19;
        });
    }

    canvas.addEventListener('pointerdown', event => {
        const point = pointerPosition(event);
        const hit = findNode(point);
        if (hit !== -1) {
            draggingNode = hit;
            canvas.setPointerCapture(event.pointerId);
        }
    });

    canvas.addEventListener('pointermove', event => {
        if (draggingNode === -1) return;
        const point = pointerPosition(event);
        const paddingX = 34;
        const paddingY = 38;
        nodes[draggingNode].x = Math.max(0, Math.min(1, (point.x - paddingX) / (canvasWidth - paddingX * 2)));
        nodes[draggingNode].y = Math.max(0, Math.min(1, (point.y - paddingY) / (canvasHeight - paddingY * 2)));
        drawGraph();
    });

    canvas.addEventListener('pointerup', event => {
        if (draggingNode !== -1) {
            if (startSelect) startSelect.value = String(draggingNode);
            if (output) output.textContent = `Start node set to ${draggingNode}.`;
            draggingNode = -1;
            drawGraph();
        }
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    });

    canvas.addEventListener('pointercancel', () => { draggingNode = -1; });
    if ('ResizeObserver' in window) new ResizeObserver(resizeCanvas).observe(canvas);
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
}
