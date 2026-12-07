"use client";

import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import FormatListBulletedOutlinedIcon from "@mui/icons-material/FormatListBulletedOutlined";
import GitHubIcon from "@mui/icons-material/GitHub";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import type { Carrera } from "../types";

interface HeaderProps {
    carreraSeleccionada: Carrera | null;
    vistaModo: "diagrama" | "lista";
    onCambiarVista: (vista: "diagrama" | "lista") => void;
    onAbrirConfiguracion: () => void;
    onExplorarPlanes: () => void;
    onVerCodigo: () => void;
    onVerInstrucciones: () => void;
    onVerContacto: () => void;
}

const VISTAS = [
    { id: "diagrama", nombre: "Diagrama", Icono: AccountTreeOutlinedIcon },
    { id: "lista", nombre: "Lista", Icono: FormatListBulletedOutlinedIcon },
] as const;

export default function Header({
    carreraSeleccionada,
    vistaModo,
    onCambiarVista,
    onAbrirConfiguracion,
    onExplorarPlanes,
    onVerCodigo,
    onVerInstrucciones,
    onVerContacto,
}: HeaderProps) {
    const accesos = [
        { nombre: "Código", descripcion: "Ver código fuente en GitHub", Icono: GitHubIcon, abrir: onVerCodigo },
        { nombre: "Instrucciones", descripcion: "Ver instrucciones", Icono: HelpOutlineOutlinedIcon, abrir: onVerInstrucciones },
        { nombre: "Contacto", descripcion: "Informar problema o sugerencia", Icono: MailOutlineIcon, abrir: onVerContacto },
        { nombre: "Ajustes", descripcion: "Abrir configuración", Icono: SettingsOutlinedIcon, abrir: onAbrirConfiguracion },
    ];

    return (
        <header className="z-50 border-b border-slate-200 bg-white/95 dark:border-slate-700/50 dark:bg-black/95">
            <div className="mx-auto max-w-[1600px] px-4 py-3 text-center md:px-6 md:py-4">
                {carreraSeleccionada && (
                    <p className="mb-0.5 text-xs text-slate-600 md:text-sm dark:text-slate-400">{carreraSeleccionada.sede}</p>
                )}
                <h1 className="text-base leading-tight font-bold tracking-wide text-slate-800 uppercase md:text-2xl dark:text-slate-100">
                    {carreraSeleccionada ? (
                        <button
                            type="button"
                            onClick={onExplorarPlanes}
                            aria-haspopup="dialog"
                            title="Explorar planes"
                            className="relative inline-flex min-h-8 max-w-full cursor-pointer items-center rounded-md px-7 text-center hover:text-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600 dark:hover:text-cyan-400"
                        >
                            <span className="min-w-0 wrap-anywhere underline decoration-slate-400 decoration-1 underline-offset-4 dark:decoration-slate-500">{carreraSeleccionada.nombre}</span>
                            <ExpandMoreIcon className="absolute top-1/2 right-1 -translate-y-1/2 text-slate-500 dark:text-slate-400" fontSize="small" />
                        </button>
                    ) : "Plan de estudios"}
                </h1>
            </div>

            <nav aria-label="Accesos del encabezado" className="mx-auto grid w-full max-w-sm grid-cols-2 gap-1 px-3 pb-2 min-[320px]:flex min-[320px]:justify-between sm:max-w-xl sm:gap-2">
                {accesos.map(({ nombre, descripcion, Icono, abrir }) => (
                    <button
                        key={nombre}
                        type="button"
                        onClick={abrir}
                        aria-haspopup="dialog"
                        title={descripcion}
                        className="flex min-h-11 min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] leading-tight font-semibold text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600 sm:flex-row sm:px-2.5 sm:text-xs md:text-sm dark:text-slate-400 dark:hover:text-white"
                    >
                        <Icono fontSize="small" />
                        <span>{nombre}</span>
                    </button>
                ))}
            </nav>

            {carreraSeleccionada && (
                <nav aria-label="Vista del plan" className="relative flex w-full border-t border-slate-200 dark:border-neutral-800 dark:bg-black">
                    {VISTAS.map(({ id, nombre, Icono }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => onCambiarVista(id)}
                            aria-pressed={vistaModo === id}
                            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 pt-3 pb-3.5 text-sm font-medium transition-colors ${vistaModo === id
                                ? "bg-slate-50 text-cyan-700 dark:bg-transparent dark:text-cyan-400"
                                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-transparent dark:hover:text-slate-200"
                                }`}
                        >
                            <Icono fontSize="small" />
                            {nombre}
                        </button>
                    ))}
                    <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute bottom-0 left-0 h-0.5 w-1/2 bg-cyan-500 transition-transform duration-200 ease-out motion-reduce:transition-none ${vistaModo === "lista" ? "translate-x-full" : "translate-x-0"}`}
                    />
                </nav>
            )}
        </header>
    );
}
