// ==========================================================
// 1. Algoritmos de Compiladores (Preprocesamiento y Postfijo)
// ==========================================================

function insertarConcatenacion(regex) {
    let resultado = '';
    const operandos = new Set(['a', 'b', 'L', 'N', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);

    for (let i = 0; i < regex.length; i++) {
        const actual = regex[i];
        const siguiente = regex[i + 1];
        resultado += actual;

        if (i < regex.length - 1) {
            const esOperandoActual = operandos.has(actual);
            const esOperandoSiguiente = operandos.has(siguiente);

            if ((esOperandoActual || actual === '*' || actual === ')') && (esOperandoSiguiente || siguiente === '(')) {
                resultado += '.';
            }
        }
    }
    return resultado;
}

const precedencia = { '|': 1, '.': 2, '*': 3 };

function convertirApostfijo(infija) {
    let salida = '';
    const pila = [];
    infija = infija.replace(/\s/g, ''); 

    for (const token of infija) {
        if (precedencia.hasOwnProperty(token)) {
            while (pila.length > 0 && pila[pila.length - 1] !== '(' && precedencia[pila[pila.length - 1]] >= precedencia[token]) {
                salida += pila.pop() + ' ';
            }
            pila.push(token);
        } else if (token === '(') {
            pila.push(token);
        } else if (token === ')') {
            while (pila.length > 0 && pila[pila.length - 1] !== '(') {
                salida += pila.pop() + ' ';
            }
            if (pila.length === 0 || pila.pop() !== '(') {
                throw new Error("Paréntesis desbalanceados o mal ubicados."); 
            }
        } else {
            salida += token + ' ';
        }
    }

    while (pila.length > 0) {
        if (pila[pila.length - 1] === '(') {
            throw new Error("Paréntesis de apertura sin cerrar."); 
        }
        salida += pila.pop() + ' ';
    }
    return salida.trim();
}

// ==========================================================
// 2. Generación del Árbol Sintáctico (SVG DINÁMICO MEJORADO)
// ==========================================================

class NodoArbol {
    constructor(valor) {
        this.valor = valor;
        this.izquierda = null;
        this.derecha = null;
        this.x = 0; 
        this.y = 0; 
    }
}

function construirArbolSintactico(postfijo) {
    const tokens = postfijo.split(' ').filter(t => t.length > 0);
    const pila = [];

    for (const token of tokens) {
        const nodo = new NodoArbol(token);
        if (precedencia.hasOwnProperty(token)) {
            if (token === '*') {
                if (pila.length < 1) throw new Error(`El operador '*' necesita un operando.`);
                nodo.izquierda = pila.pop();
            } else {
                if (pila.length < 2) throw new Error(`El operador '${token}' necesita dos operandos.`);
                nodo.derecha = pila.pop();
                nodo.izquierda = pila.pop();
            }
        }
        pila.push(nodo);
    }
    if (pila.length !== 1) {
         throw new Error("La expresión es inválida. El proceso no terminó con un único árbol.");
    }
    return pila.pop();
}

// Variables globales para el layout del árbol
let currentX_layout = 50; 
const NODE_RADIUS = 25; 
const LEVEL_SPACING = 90; 
const SIBLING_SPACING = 60; 

function calcularPosiciones(nodo, level) {
    if (!nodo) return;

    calcularPosiciones(nodo.izquierda, level + 1);
    calcularPosiciones(nodo.derecha, level + 1);

    nodo.y = level * LEVEL_SPACING + NODE_RADIUS + 30;

    if (nodo.izquierda && nodo.derecha) {
        nodo.x = (nodo.izquierda.x + nodo.derecha.x) / 2;

        // Ajuste para evitar superposición
        if (nodo.izquierda.x > nodo.derecha.x - SIBLING_SPACING) { 
            const adjustment = (nodo.izquierda.x - (nodo.derecha.x - SIBLING_SPACING)) / 2;
            nodo.izquierda.x += adjustment;
            nodo.derecha.x -= adjustment;
            nodo.x = (nodo.izquierda.x + nodo.derecha.x) / 2; 
        }

    } else if (nodo.izquierda) {
        nodo.x = nodo.izquierda.x;
    } else if (nodo.derecha) {
        nodo.x = nodo.derecha.x;
    } else {
        // Hoja (operando)
        nodo.x = currentX_layout;
        currentX_layout += NODE_RADIUS * 4 + SIBLING_SPACING; 
    }
}

function generarSVG(raiz) {
    let svgContent = '';
    
    // 1. Recorrer el árbol para encontrar los límites (para el viewBox)
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    
    function findBounds(node) {
        if (!node) return;
        minX = Math.min(minX, node.x - NODE_RADIUS);
        maxX = Math.max(maxX, node.x + NODE_RADIUS);
        minY = Math.min(minY, node.y - NODE_RADIUS);
        maxY = Math.max(maxY, node.y + NODE_RADIUS);
        findBounds(node.izquierda);
        findBounds(node.derecha);
    }
    findBounds(raiz);

    const PADDING = 20; 
    const finalWidth = (maxX === -Infinity) ? 400 : (maxX - minX + 2 * PADDING);
    const finalHeight = (maxY === -Infinity) ? 300 : (maxY - minY + 2 * PADDING);
    
    const viewBoxMinX = (minX === Infinity) ? 0 : minX - PADDING;
    const viewBoxMinY = (minY === Infinity) ? 0 : minY - PADDING;

    // 2. Definir el SVG con viewBox dinámico
    svgContent += `
        <svg width="100%" height="100%" viewBox="${viewBoxMinX} ${viewBoxMinY} ${finalWidth} ${finalHeight}" 
             style="min-width:${finalWidth}px; min-height:${finalHeight}px;">
            <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="black" /></marker>
            </defs>
    `;

    // 3. Función recursiva para dibujar nodos y aristas
    function dibujar(nodo) {
        if (!nodo) return;

        const hijos = [nodo.izquierda, nodo.derecha].filter(n => n !== null);
        hijos.forEach(hijo => {
            // Calcular el ángulo para dibujar la línea desde el borde
            const angle = Math.atan2(hijo.y - nodo.y, hijo.x - nodo.x);
            const startX = nodo.x + NODE_RADIUS * Math.cos(angle);
            const startY = nodo.y + NODE_RADIUS * Math.sin(angle);
            const endX = hijo.x - NODE_RADIUS * Math.cos(angle);
            const endY = hijo.y - NODE_RADIUS * Math.sin(angle);
            svgContent += `<line x1="${startX}" y1="${startY}" x2="${endX}" y2="${endY}" class="edge-line" marker-end=""/>`;
        });

        // Dibujar nodo
        svgContent += `<circle cx="${nodo.x}" cy="${nodo.y}" r="${NODE_RADIUS}" class="node-circle"/>`;
        svgContent += `<text x="${nodo.x}" y="${nodo.y}" class="node-text">${nodo.valor}</text>`;

        dibujar(nodo.izquierda);
        dibujar(nodo.derecha);
    }

    dibujar(raiz);
    svgContent += `</svg>`;
    return svgContent;
}

function generarArbolSVG(postfijo) {
    currentX_layout = 50; 
    const raiz = construirArbolSintactico(postfijo);
    if (!raiz) return '';

    calcularPosiciones(raiz, 0);
    return generarSVG(raiz);
}


// ==========================================================
// 3. Generación del AFND de Thompson (SVG DINÁMICO CORREGIDO)
// ==========================================================

let estadoContadorAFND = 0;
const NODE_R = 15; 

class AFND {
    constructor(inicio, fin, svgData) {
        this.inicio = inicio;
        this.fin = fin;
        this.svgData = svgData; 
    }
}

function nuevoEstado() {
    return `q${estadoContadorAFND++}`;
}

/** Crea un AFND base para un símbolo (a, b, L, N) */
function crearModuloSimbolo(simbolo, currentX) {
    const qI = nuevoEstado();
    const qF = nuevoEstado();
    const qI_x = currentX;
    const qF_x = currentX + 100;
    const y = 100;

    return new AFND(qI, qF, {
        estados: [
            { id: qI, x: qI_x, y: y },
            { id: qF, x: qF_x, y: y },
        ],
        transiciones: [
            { from: qI, to: qF, label: simbolo },
        ]
    });
}

/** Construye un AFND por Concatenación (E1 . E2) */
function crearModuloConcatenacion(afnd1, afnd2) {
    const afnd1FinEstado = afnd1.svgData.estados.find(e => e.id === afnd1.fin);
    const afnd2IniEstado = afnd2.svgData.estados.find(e => e.id === afnd2.inicio);

    if (!afnd1FinEstado || !afnd2IniEstado) {
        throw new Error("AFND Concatenación: Estado de inicio/fin no encontrado. Estructura AFND inválida.");
    }

    afnd1.svgData.transiciones.push({ from: afnd1.fin, to: afnd2.inicio, label: 'ε' });

    const currentDX = afnd2IniEstado.x;
    const offset = (afnd1FinEstado.x + 50) - currentDX;
    
    afnd2.svgData.estados.forEach(e => e.x += offset);

    return new AFND(
        afnd1.inicio,
        afnd2.fin,
        {
            estados: afnd1.svgData.estados.concat(afnd2.svgData.estados),
            transiciones: afnd1.svgData.transiciones.concat(afnd2.svgData.transiciones)
        }
    );
}

/** Construye un AFND por Unión (E1 | E2) */
function crearModuloUnion(afnd1, afnd2, currentX) {
    const afnd1IniEstado = afnd1.svgData.estados.find(e => e.id === afnd1.inicio);
    const afnd1FinEstado = afnd1.svgData.estados.find(e => e.id === afnd1.fin);
    const afnd2IniEstado = afnd2.svgData.estados.find(e => e.id === afnd2.inicio);
    const afnd2FinEstado = afnd2.svgData.estados.find(e => e.id === afnd2.fin);

    if (!afnd1IniEstado || !afnd1FinEstado || !afnd2IniEstado || !afnd2FinEstado) {
        throw new Error("AFND Unión: Estados de inicio/fin no encontrados. Estructura AFND inválida.");
    }
    
    const qI = nuevoEstado();
    const qF = nuevoEstado();
    const y_center = 150;

    const alignedX = Math.max(afnd1FinEstado.x, afnd2FinEstado.x) + 100;
    const startX = Math.min(afnd1IniEstado.x, afnd2IniEstado.x) - 100;

    const offsetX1 = startX - afnd1IniEstado.x + 50;
    afnd1.svgData.estados.forEach(e => { e.x += offsetX1; e.y = y_center - 70; });
    
    const offsetX2 = startX - afnd2IniEstado.x + 50;
    afnd2.svgData.estados.forEach(e => { e.x += offsetX2; e.y = y_center + 70; });
    
    const estados = [
        { id: qI, x: startX, y: y_center, class: 'afnd-start-node' },
        { id: qF, x: alignedX, y: y_center, class: 'afnd-final-node' },
    ].concat(afnd1.svgData.estados, afnd2.svgData.estados);

    const transiciones = afnd1.svgData.transiciones.concat(afnd2.svgData.transiciones, [
        { from: qI, to: afnd1.inicio, label: 'ε' },
        { from: qI, to: afnd2.inicio, label: 'ε' },
        { from: afnd1.fin, to: qF, label: 'ε' },
        { from: afnd2.fin, to: qF, label: 'ε' },
    ]);

    return new AFND(qI, qF, { estados, transiciones });
}

/** Construye un AFND por Clausura de Kleene (E*) */
function crearModuloClausura(afnd) {
    const afndIniEstado = afnd.svgData.estados.find(e => e.id === afnd.inicio);
    const afndFinEstado = afnd.svgData.estados.find(e => e.id === afnd.fin);

    if (!afndIniEstado || !afndFinEstado) {
        throw new Error("AFND Clausura: Estado de inicio/fin no encontrado. Estructura AFND inválida.");
    }
    
    const qI = nuevoEstado();
    const qF = nuevoEstado();
    const y = afndIniEstado.y;
    const x_start = afndIniEstado.x;
    const x_end = afndFinEstado.x;

    const estados = afnd.svgData.estados.concat([
        { id: qI, x: x_start - 80, y: y, class: 'afnd-start-node' },
        { id: qF, x: x_end + 80, y: y, class: 'afnd-final-node' },
    ]);

    const transiciones = afnd.svgData.transiciones.concat([
        { from: qI, to: qF, label: 'ε', type: 'curve' }, 
        { from: qI, to: afnd.inicio, label: 'ε' }, 
        { from: afnd.fin, to: qF, label: 'ε' }, 
        { from: afnd.fin, to: afnd.inicio, label: 'ε', type: 'buqle' }, 
    ]);

    return new AFND(qI, qF, { estados, transiciones });
}

/**
 * Función principal que construye y dibuja el AFND.
 */
function generarAFNDSVG(postfijo) {
    estadoContadorAFND = 0;
    const tokens = postfijo.split(' ').filter(t => t.length > 0);
    const pilaAFND = [];
    let currentX = 20;

    for (const token of tokens) {
        if (!precedencia.hasOwnProperty(token)) {
            pilaAFND.push(crearModuloSimbolo(token, currentX));
            currentX += 150;
        } else if (token === '.') {
            const afnd2 = pilaAFND.pop();
            const afnd1 = pilaAFND.pop();
            if (!afnd1 || !afnd2) throw new Error("AFND: Falta operando para la concatenación.");
            pilaAFND.push(crearModuloConcatenacion(afnd1, afnd2));
        } else if (token === '|') {
            const afnd2 = pilaAFND.pop();
            const afnd1 = pilaAFND.pop();
            if (!afnd1 || !afnd2) throw new Error("AFND: Falta operando para la unión.");
            pilaAFND.push(crearModuloUnion(afnd1, afnd2, currentX));
        } else if (token === '*') {
            const afnd = pilaAFND.pop();
            if (!afnd) throw new Error("AFND: Falta operando para la clausura.");
            pilaAFND.push(crearModuloClausura(afnd));
        }
    }

    if (pilaAFND.length !== 1) {
        throw new Error("El procesamiento de la expresión regular no resultó en un único AFND final.");
    }
    const finalAFND = pilaAFND.pop();

    const maxX = finalAFND.svgData.estados.reduce((max, e) => Math.max(max, e.x), 0) + 50;
    const maxY = finalAFND.svgData.estados.reduce((max, e) => Math.max(max, e.y), 0) + 50;
    const minX = finalAFND.svgData.estados.reduce((min, e) => Math.min(min, e.x), 0) - 50;
    const minY = finalAFND.svgData.estados.reduce((min, e) => Math.min(min, e.y), 0) - 50;

    // Generar SVG con viewBox dinámico para AFND
    let svgContent = `
        <svg width="100%" height="100%" viewBox="${minX} ${minY} ${maxX - minX} ${maxY - minY}" style="min-width:${maxX}px; min-height:${maxY}px;">
            <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="black" /></marker>
            </defs>
    `;

    // 1. Dibujar transiciones
    finalAFND.svgData.transiciones.forEach(t => {
        const from = finalAFND.svgData.estados.find(e => e.id === t.from);
        const to = finalAFND.svgData.estados.find(e => e.id === t.to);
        if (!from || !to) return;
        
        let line = `<line x1="${from.x + NODE_R}" y1="${from.y}" x2="${to.x - NODE_R}" y2="${to.y}" class="edge-line"/>`;
        let labelY = (from.y + to.y) / 2 + 5;
        let labelX = (from.x + to.x) / 2;

        if (t.type === 'buqle' && from.y === to.y) {
            line = `<path d="M ${from.x} ${from.y - NODE_R} A 40 40 0 1 1 ${to.x} ${to.y - NODE_R}" class="edge-line" marker-end="url(#arrowhead)"/>`;
            labelY = from.y - 45;
        } else if (t.type === 'curve') {
             line = `<path d="M ${from.x + NODE_R} ${from.y} C ${from.x + 50} ${from.y - 80}, ${to.x - 50} ${to.y - 80}, ${to.x - NODE_R} ${to.y}" class="edge-line" marker-end="url(#arrowhead)"/>`;
             labelY = from.y - 60;
             labelX = (from.x + to.x) / 2;
        }

        svgContent += line;
        svgContent += `<text x="${labelX}" y="${labelY}" class="edge-label">${t.label}</text>`;
    });

    // 2. Dibujar estados
    finalAFND.svgData.estados.forEach(e => {
        svgContent += `<circle cx="${e.x}" cy="${e.y}" r="${NODE_R}" class="node-circle ${e.class || ''}"/>`;
        
        if (e.id === finalAFND.fin) {
             svgContent += `<circle cx="${e.x}" cy="${e.y}" r="${NODE_R - 4}" class="node-circle afnd-final-node-inner"/>`;
        }

        svgContent += `<text x="${e.x}" y="${e.y}" class="node-text">${e.id.replace('q', '')}</text>`;
    });

    // 3. Dibujar flecha inicial
    const inicio = finalAFND.svgData.estados.find(e => e.id === finalAFND.inicio);
    svgContent += `<line x1="${inicio.x - 40}" y1="${inicio.y}" x2="${inicio.x - NODE_R}" y2="${inicio.y}" class="edge-line"/>`;

    svgContent += `</svg>`;
    return svgContent;
}

// ==========================================================
// 4. Interacción con la Interfaz (DOM)
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
    const generateButton = document.getElementById('generate-button');
    const outputMessage = document.getElementById('output-message');
    const arbolVisualOutput = document.getElementById('arbol-visual-output');
    const afndVisualOutput = document.getElementById('afnd-visual-output');
    const regexInput = document.getElementById('regex-input');

    generateButton.addEventListener('click', () => {
        const regex = regexInput.value;

        if (!regex) {
            outputMessage.innerHTML = "<p style='color:#dc3545;'>⚠️ Error: Introduce una expresión regular válida.</p>";
            arbolVisualOutput.innerHTML = '';
            afndVisualOutput.innerHTML = '';
            return;
        }

        try {
            outputMessage.innerHTML = "";

            // 1. Algoritmos de Compiladores
            const regexExplicita = insertarConcatenacion(regex);
            const postfijo = convertirApostfijo(regexExplicita);

            // 2. Generación de Modelos SVG
            const arbolSVG = generarArbolSVG(postfijo);
            const afndSVG = generarAFNDSVG(postfijo); 

            // 3. Actualizar la interfaz
            arbolVisualOutput.innerHTML = arbolSVG;
            afndVisualOutput.innerHTML = afndSVG;

            // Mostrar la expresión postfija
            outputMessage.innerHTML = `
                <h3 style="color: #007bff;">1. Expresión Postfija (Shunting-Yard)</h3>
                <pre style="color: #28a745; font-size: 1.1em; border-bottom: 1px solid #495057; padding-bottom: 10px;">${postfijo}</pre>
                <p style="color: #f8f9fa;">✅ El Árbol Sintáctico y el AFND de Thompson se han generado dinámicamente.</p>
            `;

        } catch (error) {
            outputMessage.innerHTML = `<p style='color:#dc3545;'>❌ **Error al procesar la expresión:** ${error.message}.</p>`;
            arbolVisualOutput.innerHTML = '';
            afndVisualOutput.innerHTML = '';
        }
    });
});