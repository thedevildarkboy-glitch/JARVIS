const fs = require('fs');
const path = require('path');

// Configuración de la ruta: se creará en la raíz del proyecto
const VAULT_ROOT = path.join(__dirname, 'cerebro');

// Estructura completa de carpetas y archivos solicitada
const estructuraBoveda = {
  "01 - Inicio": [
    "Inicio.md", "Mapa general.md", "Cómo usar esta bóveda.md", "Objetivos.md", "Estado actual.md", "Accesos rápidos.md"
  ],
  "02 - Núcleo del proyecto": [
    "MOC - Núcleo del proyecto.md", "Descripción general.md", "Objetivo principal.md", "Visión.md", "Prioridades.md", "Problemas a resolver.md", "Ideas centrales.md", "Decisiones importantes.md"
  ],
  "03 - Conocimiento": [
    "MOC - Conocimiento.md", "Conceptos clave.md", "Temas importantes.md", "Preguntas frecuentes.md", "Aprendizajes.md", "Glosario.md", "Notas de estudio.md"
  ],
  "04 - Investigación y recursos": [
    "MOC - Investigación y recursos.md", "Fuentes importantes.md", "Lecturas pendientes.md", "Resúmenes.md", "Referencias.md", "Links útiles.md", "Herramientas.md"
  ],
  "05 - Ideas": [
    "MOC - Ideas.md", "Ideas rápidas.md", "Ideas por desarrollar.md", "Ideas descartadas.md", "Conexiones entre ideas.md", "Inspiración.md"
  ],
  "06 - Proyectos": [
    "MOC - Proyectos.md", "Proyectos activos.md", "Proyectos futuros.md", "Proyectos pausados.md", "Proyecto ejemplo.md"
  ],
  "07 - Tareas y seguimiento": [
    "MOC - Tareas y seguimiento.md", "Pendientes.md", "Próximos pasos.md", "Avance semanal.md", "Bitácora.md", "Revisión mensual.md"
  ],
  "08 - Contenido y comunicación": [
    "MOC - Contenido y comunicación.md", "Ideas de contenido.md", "Guiones.md", "Publicaciones.md", "Mensajes importantes.md", "Preguntas de audiencia o clientes.md"
  ],
  "09 - Personas y relaciones": [
    "MOC - Personas y relaciones.md", "Contactos importantes.md", "Clientes o prospectos.md", "Colaboradores.md", "Reuniones.md", "Seguimientos.md"
  ],
  "10 - Plantillas": [
    "Plantilla - Nota rápida.md", "Plantilla - Nota de estudio.md", "Plantilla - Idea.md", "Plantilla - Proyecto.md", "Plantilla - Reunión.md", "Plantilla - Cliente o contacto.md", "Plantilla - Recurso.md", "Plantilla - Avance semanal.md", "Plantilla - Resumen.md", "Plantilla - Decisión importante.md"
  ],
  "11 - Archivo": [
    "Información antigua.md", "Ideas archivadas.md", "Proyectos cerrados.md", "Notas sin clasificar.md"
  ],
  "12 - Prompts": [
    "Prompts para trabajar con Claude.md", "Prompts para resumir información.md", "Prompts para organizar ideas.md", "Prompts para crear contenido.md", "Prompts para investigar.md", "Prompts para mejorar textos.md", "Prompts para tomar decisiones.md"
  ]
};

// Función auxiliar para escribir archivos asegurando que exista la carpeta
function crearArchivo(carpeta, nombre, contenido) {
  const rutaCarpeta = path.join(VAULT_ROOT, carpeta);
  if (!fs.existsSync(rutaCarpeta)) {
    fs.mkdirSync(rutaCarpeta, { recursive: true });
  }
  fs.writeFileSync(path.join(rutaCarpeta, nombre), contenido.trim(), 'utf-8');
}

console.log("⚡ INICIANDO CONSTRUCCIÓN DEL SEGUNDO CEREBRO: ALTERCORE_OS_CORE_BRAIN...");

// 1. CREAR README GENERAL
const readmeContent = `# 🧠 ALTERCORE_OS_CORE_BRAIN

Bóveda de Obsidian centralizada para la gestión de conocimiento, desarrollo técnico y automatizaciones de ALTERCORE OS.

## 🚀 Cómo abrir en Obsidian
1. Abre tu aplicación de Obsidian en local.
2. Selecciona **"Open folder as vault"** (Abrir carpeta existente como bóveda).
3. Selecciona la carpeta \`cerebro\` que se encuentra en la raíz de este proyecto.

## 🧭 ¿Por dónde empezar?
Abre primero el archivo: \`[[Inicio]]\` dentro de la carpeta \`01 - Inicio\`. Funciona como tu Dashboard Holográfico Central.
`;
if (!fs.existsSync(VAULT_ROOT)) fs.mkdirSync(VAULT_ROOT, { recursive: true });
fs.writeFileSync(path.join(VAULT_ROOT, 'README.md'), readmeContent.trim(), 'utf-8');


// 2. CREAR ARCHIVO INICIO.MD (DASHBOARD)
const inicioContent = `---
type: dashboard
system: ALTERCORE_OS
status: operational
---
# 🧠 ALTERCORE_OS_CORE_BRAIN // DASHBOARD CENTRAL

**Tema Principal:** Base de conocimiento, documentación técnica y registro de intenciones para el ecosistema JARVIS / ALTERCORE OS.
**Objetivo:** Centralizar la memoria a largo plazo del sistema, flujos de n8n, prompts y control de versiones.

---

## 🧭 MAPA DE ACCESOS RÁPIDOS
- 🖥️ **Núcleo del Sistema:** [[MOC - Núcleo del proyecto]] | [[Descripción general]] | [[Decisiones importantes]]
- 🤖 **Módulo IA:** [[MOC - Conocimiento]] | [[Conceptos clave]] | [[Prompts para trabajar con Claude]]
- 🔌 **Conexiones:** [[MOC - Investigación y recursos]] | [[Herramientas]] | [[Links útiles]]
- 🎯 **Operaciones:** [[MOC - Proyectos]] | [[Proyectos activos]] | [[MOC - Tareas y seguimiento]]

---

## ⚡ TAREAS ACTUALES Y PRÓXIMOS PASOS
- [x] Construir el puente OAuth2 global para Google y Spotify.
- [x] Corregir los errores de renderizado de ventanas internas (Iframe embed/tv bypass).
- [ ] Ejecutar el script de inicialización del Segundo Cerebro.
- [ ] Mapear los Webhooks de n8n para inyectar notas automáticamente mediante comandos de voz.

## 📅 SISTEMA RECOMENDADO DE USO DIARIO
1. **Mañana:** Revisar [[Pendientes]] y el estado del [[Avance semanal]].
2. **Durante el Desarrollo:** Registrar código o ideas rápidas en [[Ideas rápidas]] o usar las [[10 - Plantillas|Plantillas]].
3. **Noche:** Guardar los logs de errores críticos en la [[Bitácora]] para su posterior análisis con Claude.
`;
crearArchivo("01 - Inicio", "Inicio.md", inicioContent);


// 3. CREAR MAPA GENERAL Y CÓMO USAR
const mapaContent = `# 🧭 Mapa General del Cerebro
Esta bóveda está diseñada de forma helicoidal. Los inputs entran como una idea difusa en \`[[Ideas rápidas]]\`, se procesan con ayuda de Claude usando los \`[[Prompts para trabajar con Claude]]\`, se transforman en conocimiento técnico en \`[[Conceptos clave]]\` y finalmente se ejecutan como un plan de acción real en \`[[Proyectos activos]]\`.

### Conexiones Estructurales:
- Todas las carpetas principales cuentan con un **MOC (Map of Content)** que actúa como índice automatizado.
- Usa los enlaces \`[[Nombre Nota]]\` para saltar instantáneamente entre la documentación del código Next.js y los flujos de n8n.
`;
crearArchivo("01 - Inicio", "Mapa general.md", mapaContent);

const usarContent = `# 🛠️ Cómo Usar esta Bóveda como Segundo Cerebro

1. **Creación de Notas:** Utiliza siempre la sintaxis de corchetes dobles \`[[Nueva Nota]]\` para crear conceptos en caliente.
2. **Etiquetas del Sistema (Tags Tácticos):**
   - \`#idea\` -> Para conceptos de software o comandos que se te ocurran.
   - \`#pendiente\` -> Tareas pendientes de código en ALTERCORE.
   - \`#proyecto\` -> Hitos grandes (ej: Migración a Localhost).
   - \`#aprendizaje\` -> Errores de Next.js o n8n solucionados con éxito.
   - \`#recurso\` -> Enlaces a documentaciones oficiales de Genkit, Tailwind o Firebase.

3. **Uso Avanzado:** Copia los archivos de la carpeta \`[[12 - Prompts]]\` y pégalos en tus conversaciones de Claude para que formatee tus notas exactamente con la estructura de este cerebro.
`;
crearArchivo("01 - Inicio", "Cómo usar esta bóveda.md", usarContent);


// 4. CREAR MOCS POR DEFECTO Y PLANTILLAS
Object.keys(estructuraBoveda).forEach(carpeta => {
  estructuraBoveda[carpeta].forEach(archivo => {
    if (archivo !== "Inicio.md" && archivo !== "Mapa general.md" && archivo !== "Cómo usar esta bóveda.md") {
      let contenidoBase = `# ${archivo.replace('.md', '')}\n\nDocumento base del sistema operativo neural ALTERCORE.`;
      
      if (archivo.startsWith("MOC - ")) {
        contenidoBase = `---
type: MOC
---
# ${archivo.replace('.md', '')}\n\n[[- Inicio|⬅️ Volver al Dashboard]]\n\n## 🗂️ Índices de Contenido de la Sección\n- [[${carpeta}]]`;
      }
      
      if (carpeta === "10 - Plantillas") {
        contenidoBase = `---
fecha: {{date}}
tags: [#plantilla]
---
# ${archivo.replace('.md', '')}
- **ID Relacionado:** - **Contexto:** ## 📝 Detalles Principales
- [ ] Campo de acción 1

## 🔗 Conexiones
- [[Inicio]]
`;
      }

      if (carpeta === "12 - Prompts") {
        contenidoBase = `# ${archivo.replace('.md', '')}
## 🤖 PROMPT PARA CLAUDE:
\`\`\`text
Actúa como la extensión de memoria de JARVIS para ALTERCORE OS. 
Voy a pasarte una serie de ideas, logs o código. Tu objetivo es formatearlo en código Markdown limpio utilizando tags como #idea o #aprendizaje, estructurarlo con encabezados limpios y prepararlo para que yo lo guarde directamente en la sección ${carpeta} de mi Obsidian.
\`\`\`
`;
      }

      crearArchivo(carpeta, archivo, contenidoBase);
    }
  });
});

console.log("🚀 ¡SISTEMA COMPLETADO CON ÉXITO! La carpeta 'cerebro' ha sido generada en la raíz del proyecto.");