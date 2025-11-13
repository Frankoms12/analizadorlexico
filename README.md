# ⚛️ Herramientas de Expresiones Regulares y Autómatas

Este repositorio contiene una herramienta web interactiva para la validación de cadenas y, fundamentalmente, para la **conversión y visualización de Expresiones Regulares (ER)** en sus respectivas representaciones de **Autómata Finito No Determinista (AFN)** y **Autómata Finito Determinista (AFD)**.

Es un recurso educativo implementado completamente en **HTML, CSS y JavaScript** (sin dependencias externas), ideal para el estudio de la Teoría de Autómatas y Lenguajes Formales.

---

## 🛠️ Características Principales

El proyecto se divide en dos secciones principales:

### 1. 🔬 Validador de Cadenas por Expresión Regular

Permite probar si una cadena de texto coincide con una expresión regular específica.

* **ER Definida:** `^([0-9]+|[a-zA-Z][a-zA-Z0-9]*)\.$`
* **Lenguaje Aceptado:** Cadenas que representan un **número entero** o un **identificador** alfanumérico, obligatoriamente seguidas de un **punto** (`.`).

### 2. 🌳 Generador Dinámico de Autómatas

Implementa los algoritmos de compilación clásicos para la construcción y visualización de autómatas a partir de una ER dada:

* **Árbol Sintáctico:** Construye la representación jerárquica de la expresión usando el algoritmo **Shunting-Yard**.
* **AFN (Autómata Finito No Determinista):** Generado a partir del árbol mediante el algoritmo de **Thompson**. Este autómata utiliza transiciones épsilon ($\epsilon$).
* **AFD (Autómata Finito Determinista):** Generado a partir del AFN mediante el **Algoritmo de Construcción de Subconjuntos**.

---

## 🚀 Uso y Despliegue

### Requisitos

Solo se necesita un navegador web moderno (Chrome, Firefox, Edge, etc.).

### Ejecución

1.  Clona o descarga este repositorio:
    ```bash
    git clone [https://github.com/tu-usuario/nombre-del-repo.git](https://github.com/tu-usuario/nombre-del-repo.git)
    ```
2.  Abre el archivo `index.html` directamente en tu navegador.

### Sintaxis de la Expresión Regular

El generador de autómatas acepta la siguiente sintaxis para la expresión de entrada:

| Símbolo | Operación | Ejemplo |
| :---: | :--- | :--- |
| `a`, `b`, `0`, `1`, etc. | Símbolos/Operandos | `a` |
| `()` | Agrupación | `(a|b)` |
| `|` | Unión (OR) | `a|b` |
| `*` | Cerradura de Kleene (Cero o más repeticiones) | `a*` |

> **Nota:** La **concatenación** es implícita. Por ejemplo, `ab` es interpretado como `a.b`.

---

## 🧠 Algoritmos Implementados

Los siguientes algoritmos fueron desarrollados en JavaScript para manejar la conversión:

### A. Preprocesamiento

1.  **`insertarConcatenacion(regex)`:** Transforma la ER infija implícita a una infija con concatenación explícita (`.`).
    * Ejemplo: `a(a|b)*b` $\rightarrow$ `a.(a|b)*.b`
2.  **`convertirApostfijo(infija)`:** Aplica el algoritmo **Shunting-Yard** para convertir la ER de notación infija a **Postfija**.

### B. Construcción del Autómata

1.  **Construcción del Árbol Sintáctico:** Se realiza a partir de la expresión postfija.
2.  **`buildThompsonNFA(node)`:** Convierte el Árbol Sintáctico a un AFN con $\epsilon$-transiciones.
3.  **`buildDFA(nfa)`:** Implementa el Algoritmo de Subconjuntos para convertir el AFN resultante en un AFD equivalente.

---

## 🤝 Contribución

Las contribuciones son bienvenidas, especialmente para mejorar la visualización SVG o la eficiencia de los algoritmos de construcción de autómatas.

1.  Haz un *fork* del proyecto.
2.  Crea una rama para tu característica (`git checkout -b feature/AmazingFeature`).
3.  Haz *commit* de tus cambios (`git commit -m 'Add some AmazingFeature'`).
4.  Haz *push* a la rama (`git push origin feature/AmazingFeature`).
5.  Abre un *Pull Request*.
