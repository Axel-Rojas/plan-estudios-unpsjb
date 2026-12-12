"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ArrowForward from "@mui/icons-material/ArrowForward";
import Close from "@mui/icons-material/Close";
import Pause from "@mui/icons-material/Pause";
import PlayArrow from "@mui/icons-material/PlayArrow";
import Sync from "@mui/icons-material/SyncOutlined";
import { BOTON_PRINCIPAL } from "../lib/estilosBoton";

const pasos = [
    {
        titulo: "Marcá tu avance",
        texto: <>Tocá el botón <Sync fontSize="inherit" aria-label="de las dos flechas" className="text-cyan-700 dark:text-cyan-300" /> de una materia habilitada. Con cada toque pasás de <strong>Pendiente</strong> a <strong>En curso</strong>, después a <strong>Regular</strong> (final pendiente) y finalmente a <strong>Aprobada</strong> (promocionada o con el final aprobado). Si volvés a tocar, regresás a <strong>Pendiente</strong>.</>,
        imagen: "estados",
        alt: "El botón para cambiar el estado está abajo a la derecha de la tarjeta.",
    },
    {
        titulo: "Elegí cómo ver tu plan",
        texto: "Usá las pestañas de arriba para cambiar de vista. En Diagrama podés seguir las conexiones y en Lista podés revisar las materias por año.",
        imagen: "vistas",
        alt: "Las pestañas Diagrama y Lista están encima de las materias.",
    },
    {
        titulo: "Seguí las correlativas",
        texto: "En Diagrama, tocá una tarjeta para resaltar sus correlativas y las materias que dependen de ella. Tocá de nuevo la misma tarjeta para volver al plan completo.",
        imagen: "correlativas",
        alt: "Al elegir Estadística se resaltan Álgebra y Análisis Matemático.",
    },
    {
        titulo: "Compartí tu avance",
        texto: "Obtené un resumen de tu avance listo para compartir como quieras.",
        imagen: "compartir",
        alt: "El botón Copiar avance está a la derecha de la barra de progreso. Vos elegís en qué chat pegar el texto.",
    },
    {
        titulo: "Tu progreso queda en este navegador",
        texto: "En ningún momento almacenamos datos académicos de los estudiantes en nuestros servidores. Tu avance se guarda automáticamente solo en este navegador. Si borrás los datos del sitio, perdés tu progreso.",
        imagen: "progreso",
        alt: "Una computadora muestra el progreso guardado localmente.",
    },
];

const botonIcono = "grid size-11 cursor-pointer place-items-center rounded-full hover:bg-slate-100 dark:hover:bg-neutral-800";

export default function GuiaPlan({ onClose }: { onClose: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [indice, cambiarPaso] = useState(0);
    const [animar, setAnimar] = useState(true);
    const paso = pasos[indice];
    const ultimo = indice === pasos.length - 1;

    useEffect(() => {
        const modal = dialog.current!;
        modal.showModal();
        return () => modal.close();
    }, []);

    return (
        <dialog
            ref={dialog}
            aria-labelledby="titulo-guia"
            onCancel={onClose}
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
            className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-xl rounded-3xl bg-white text-slate-900 shadow-2xl backdrop:bg-slate-950/65 dark:backdrop:bg-black/60 backdrop:backdrop-blur-sm dark:border dark:border-neutral-800 dark:bg-black dark:text-white"
        >
            <div className="p-4 pt-2 sm:p-6 sm:pt-3">
                <header className="flex justify-end">
                    <button className={botonIcono} aria-label="Cerrar guía" onClick={onClose}>
                        <Close fontSize="small" />
                    </button>
                </header>
                <div className="relative overflow-hidden rounded-2xl">
                    <picture key={paso.imagen}>
                        {!ultimo && animar && (
                            <source media="(prefers-reduced-motion: no-preference)" srcSet={`/guia/${paso.imagen}.gif`} />
                        )}
                        <Image unoptimized width={864} height={384} className="w-full"
                            src={`/guia/${paso.imagen}.webp`} alt={paso.alt} />
                    </picture>
                    {!ultimo && (
                        <button
                            aria-label={animar ? "Desactivar animaciones" : "Activar animaciones"}
                            onClick={() => setAnimar(!animar)}
                            className={`absolute right-1 bottom-1 grid size-9 cursor-pointer place-items-center rounded-full bg-white/90 text-slate-800 shadow-sm hover:bg-white motion-reduce:hidden sm:right-2 sm:bottom-2`}
                        >
                            {animar ? <Pause fontSize="small" /> : <PlayArrow fontSize="small" />}
                        </button>
                    )}
                </div>
                <section aria-live="polite" aria-atomic="true" className="mt-5 min-h-36 sm:min-h-32">
                    <h2 id="titulo-guia" className="text-2xl font-bold tracking-tight sm:text-[26px]">{paso.titulo}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">{paso.texto}</p>
                </section>
                <footer className="mt-5 flex items-center justify-between">
                    <button
                        className="min-h-11 cursor-pointer px-2 text-sm font-medium text-slate-600 hover:underline dark:text-slate-300"
                        onClick={indice ? () => cambiarPaso(indice - 1) : onClose}
                    >
                        {indice ? "Anterior" : "Omitir guía"}
                    </button>
                    <button
                        className={BOTON_PRINCIPAL + " flex items-center gap-2"}
                        onClick={ultimo ? onClose : () => cambiarPaso(indice + 1)}
                    >
                        {ultimo ? "Ver mi plan" : "Siguiente"} <ArrowForward fontSize="small" />
                    </button>
                </footer>
            </div>
        </dialog>
    );
}
