export interface NavItem {
  href: string;
  label: string;
  description: string;
}

export const mainNavigation: NavItem[] = [
  { href: "/", label: "Inicio", description: "Panel y resumen de tareas" },
  { href: "/tareas", label: "Tareas", description: "Gestiona tus tareas" },
  { href: "/componentes", label: "Componentes", description: "Catálogo de UI" },
  { href: "/preferencias", label: "Preferencias", description: "Perfil, tema y objetivo" },
  { href: "/laboratorio", label: "Laboratorio", description: "Remote functions (experimental)" },
  { href: "/guia", label: "Guía", description: "Documentación de la plantilla" },
];
