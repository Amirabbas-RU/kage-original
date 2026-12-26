// Every word on the site lives here. Text in [SQUARE BRACKETS] is a placeholder: replace it.
export const PRODUCT = "[Product Name]";

export const languages = { en: "English", es: "Español" };

export const links = {
  // PLACEHOLDER addresses: replace with your real channels.
  chat: "https://example.com/chat",
  source: "https://example.com/source",
  support: "https://example.com/support",
  social: "https://example.com/social",
};

export const editions = [
  { id: "mac", name: "macOS", command: "curl -fsSL https://example.com/install.sh | sh" },
  { id: "win", name: "Windows", command: "irm https://example.com/install.ps1 | iex" },
  { id: "linux", name: "Linux", command: "curl -fsSL https://example.com/linux.sh | sh" },
];

export const content = {
  en: {
    nav: { overview: "Overview", features: "Features", downloads: "Downloads", docs: "Docs" },
    language: "Language",
    skip: "Skip to content",
    hero: {
      title: "A steady light for your work",
      text: "[One or two sentences on what your product does and who it is for.]",
      primary: "Get started",
      secondary: "See the features",
      art: "Engraved-style drawing of a lighthouse on a headland, under a crescent moon, above rolling sea lines",
      facts: [["[Version]", "Current release"], ["[Price]", "What it costs"], ["[License]", "How it is licensed"]],
    },
    story: {
      title: "What it does for you",
      items: [
        ["Ready from the start", "[The setup your product saves people from doing.]"],
        ["Shaped to fit", "[What people can change, and how.]"],
        ["Safe to update", "[How mistakes or bad updates can be undone.]"],
        ["Private by habit", "[What data stays on the device.]"],
      ],
    },
    start: {
      title: "Get started",
      intro: "Choose your system. These commands are placeholders that point to example.com.",
      choose: "Show command",
      chosen: "Selected",
      copy: "Copy",
      copied: "Copied to clipboard",
      failed: "Copy failed. Select the text instead.",
      steps: ["Back up anything important.", "Run the command in a terminal.", "Open the app and finish setup."],
      requirement: { mac: "[macOS version and chip]", win: "[Windows version]", linux: "[Distributions supported]" },
    },
    needs: {
      title: "Before you begin",
      head: ["Requirement", "Minimum", "Recommended"],
      rows: [["Memory", "[4 GB]", "[8 GB]"], ["Free space", "[2 GB]", "[10 GB]"], ["Processor", "[64-bit]", "[4 cores]"], ["Internet", "[For install]", "[For updates]"]],
    },
    community: {
      title: "People behind it",
      credit: "Made by [Maker names] with help from [Contributors].",
      items: [["chat", "Ask for help", "Join the community chat."], ["source", "Contribute", "Report a problem or send a change."], ["support", "Support us", "[Sponsors and ways to give.]"]],
    },
    footer: { explore: "Explore", community: "Community", follow: "Follow", chat: "Chat", source: "Source", support: "Support", social: "Social", closing: "Keep the light on.", art: "Engraved frieze of a horned mask, skulls, two dragons and a phoenix among swirling waves", rights: "© 2026 [Owner name]. All rights reserved.", top: "Back to top" },
    docs: { title: "Docs", intro: "[Placeholder documentation.]", sections: [["Install", "Run the command for your system from the Get started section."], ["Configure", "[Where settings live and what they do.]"], ["Remove", "[How to uninstall.]"]], back: "Back to the home page" },
  },
  es: {
    nav: { overview: "Resumen", features: "Funciones", downloads: "Descargas", docs: "Guía" },
    language: "Idioma",
    skip: "Saltar al contenido",
    hero: {
      title: "Una luz firme para tu trabajo",
      text: "[Una o dos frases sobre qué hace tu producto y para quién es.]",
      primary: "Empezar",
      secondary: "Ver las funciones",
      art: "Dibujo estilo grabado de un faro en un cabo, bajo una luna creciente, sobre líneas de mar",
      facts: [["[Versión]", "Edición actual"], ["[Precio]", "Cuánto cuesta"], ["[Licencia]", "Cómo se distribuye"]],
    },
    story: {
      title: "Qué hace por ti",
      items: [
        ["Listo desde el principio", "[La configuración que tu producto evita.]"],
        ["A tu medida", "[Qué se puede cambiar y cómo.]"],
        ["Actualiza con calma", "[Cómo deshacer errores o actualizaciones.]"],
        ["Privado por costumbre", "[Qué datos se quedan en el equipo.]"],
      ],
    },
    start: {
      title: "Empezar",
      intro: "Elige tu sistema. Estos comandos son de ejemplo y apuntan a example.com.",
      choose: "Ver comando",
      chosen: "Elegido",
      copy: "Copiar",
      copied: "Copiado al portapapeles",
      failed: "No se pudo copiar. Selecciona el texto.",
      steps: ["Guarda una copia de lo importante.", "Ejecuta el comando en una terminal.", "Abre la aplicación y termina la configuración."],
      requirement: { mac: "[Versión de macOS y chip]", win: "[Versión de Windows]", linux: "[Distribuciones compatibles]" },
    },
    needs: {
      title: "Antes de empezar",
      head: ["Requisito", "Mínimo", "Recomendado"],
      rows: [["Memoria", "[4 GB]", "[8 GB]"], ["Espacio libre", "[2 GB]", "[10 GB]"], ["Procesador", "[64 bits]", "[4 núcleos]"], ["Internet", "[Para instalar]", "[Para actualizar]"]],
    },
    community: {
      title: "Quién lo hace",
      credit: "Creado por [Nombres] con ayuda de [Colaboradores].",
      items: [["chat", "Pide ayuda", "Únete al chat de la comunidad."], ["source", "Colabora", "Informa de un problema o envía un cambio."], ["support", "Apóyanos", "[Patrocinadores y formas de ayudar.]"]],
    },
    footer: { explore: "Explorar", community: "Comunidad", follow: "Síguenos", chat: "Chat", source: "Código", support: "Apoyo", social: "Redes", closing: "Que la luz siga encendida.", art: "Friso estilo grabado con una máscara con cuernos, calaveras, dos dragones y un fénix entre olas", rights: "© 2026 [Nombre del titular]. Todos los derechos reservados.", top: "Volver arriba" },
    docs: { title: "Guía", intro: "[Documentación de ejemplo.]", sections: [["Instalar", "Ejecuta el comando de tu sistema de la sección Empezar."], ["Configurar", "[Dónde están los ajustes y qué hacen.]"], ["Desinstalar", "[Cómo eliminarlo.]"]], back: "Volver al inicio" },
  },
};
