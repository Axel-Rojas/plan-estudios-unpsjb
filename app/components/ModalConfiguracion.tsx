"use client";

import { useEffect, useRef, useState } from "react";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { FACULTAD_NOMBRES } from "../data";
import { BOTON_BORRAR_PROGRESO, BOTON_PRINCIPAL } from "../lib/estilosBoton";
import type { Carrera } from "../types";
import { SelectorTema } from "./SelectorTema";

interface ModalConfiguracionProps {
    carreras: Carrera[];
    carreraSeleccionada: Carrera | null;
    tieneCarreraGuardada: boolean;
    enfocarPlanes: boolean;
    onSeleccionarCarrera: (carrera: Carrera) => void;
    onCerrar: () => void;
    onBorrarProgreso: () => void;
}

const CLASE_SELECT = "min-h-11 w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-800 focus-visible:outline-2 focus-visible:outline-cyan-600 sm:text-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-slate-100";

export default function ModalConfiguracion({
    carreras,
    carreraSeleccionada,
    tieneCarreraGuardada,
    enfocarPlanes,
    onSeleccionarCarrera,
    onCerrar,
    onBorrarProgreso,
}: ModalConfiguracionProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const facultadRef = useRef<HTMLSelectElement>(null);
    const facultades = [...new Set(carreras.map((carrera) => carrera.facultad))].sort((a, b) =>
        (FACULTAD_NOMBRES[a] ?? a).localeCompare(FACULTAD_NOMBRES[b] ?? b, "es"),
    );
    const [facultad, setFacultad] = useState(carreraSeleccionada?.facultad ?? facultades[0] ?? "");
    const [nombreCarrera, setNombreCarrera] = useState(carreraSeleccionada?.nombre ?? "");
    const carrerasDeFacultad = carreras
        .filter((carrera) => carrera.facultad === facultad)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    const planElegido = carrerasDeFacultad.find((carrera) => carrera.nombre === nombreCarrera);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        dialog.showModal();
        if (enfocarPlanes) facultadRef.current?.focus();
        return () => dialog.close();
    }, [enfocarPlanes]);

    function cerrar() {
        dialogRef.current?.close();
        onCerrar();
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="configuracion-titulo"
            onCancel={(event) => {
                event.preventDefault();
                cerrar();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) cerrar();
            }}
            className="mx-auto mt-auto mb-0 max-h-[calc(100dvh-1rem)] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm sm:m-auto sm:max-w-lg sm:rounded-2xl dark:border-neutral-800 dark:bg-black dark:text-slate-100 dark:backdrop:bg-black/60"
        >
            <div>
                <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white px-4 py-2 sm:px-6 dark:bg-black">
                    <h2 id="configuracion-titulo" className="text-xl font-bold tracking-tight">Configuración</h2>
                    <button
                        type="button"
                        onClick={cerrar}
                        aria-label="Cerrar configuración"
                        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <CloseOutlinedIcon fontSize="small" />
                    </button>
                </div>

                <div className="space-y-5 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
                    <section aria-labelledby="explorar-planes-titulo">
                        <h3 id="explorar-planes-titulo" className="text-sm font-semibold">Explorar planes</h3>
                        {tieneCarreraGuardada && (
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Al recargar, volvés a tu carrera guardada.</p>
                        )}
                        <form
                            className="mt-3 grid gap-3"
                            onSubmit={(event) => {
                                event.preventDefault();
                                if (!planElegido) return;
                                onSeleccionarCarrera(planElegido);
                                cerrar();
                            }}
                        >
                            <label className="grid min-w-0 gap-1 text-sm font-medium">
                                Facultad
                                <select
                                    ref={facultadRef}
                                    value={facultad}
                                    onChange={(event) => {
                                        setFacultad(event.target.value);
                                        setNombreCarrera("");
                                    }}
                                    className={CLASE_SELECT}
                                >
                                    {facultades.map((opcion) => (
                                        <option key={opcion} value={opcion}>{FACULTAD_NOMBRES[opcion] ?? opcion}</option>
                                    ))}
                                </select>
                            </label>
                            <label className="grid min-w-0 gap-1 text-sm font-medium">
                                Carrera
                                <select
                                    value={nombreCarrera}
                                    onChange={(event) => setNombreCarrera(event.target.value)}
                                    className={CLASE_SELECT}
                                >
                                    <option value="" disabled>Seleccioná una carrera</option>
                                    {carrerasDeFacultad.map((carrera) => (
                                        <option key={carrera.nombre} value={carrera.nombre}>{carrera.nombre}</option>
                                    ))}
                                </select>
                            </label>
                            <button
                                type="submit"
                                disabled={!planElegido}
                                className={BOTON_PRINCIPAL + " w-full"}
                            >
                                Ver plan
                            </button>
                        </form>
                    </section>

                    <section aria-labelledby="apariencia-titulo" className="space-y-2">
                        <h3 id="apariencia-titulo" className="text-sm font-semibold">Apariencia</h3>
                        <SelectorTema />
                    </section>

                    <section aria-labelledby="datos-titulo" className="space-y-3 pt-2">
                        <div>
                            <h3 id="datos-titulo" className="text-sm font-semibold">Datos</h3>
                            <p id="datos-descripcion" className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                Tu progreso se guarda solo en este dispositivo.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onBorrarProgreso}
                            aria-haspopup="dialog"
                            aria-describedby="datos-descripcion"
                            className={BOTON_BORRAR_PROGRESO}
                        >
                            <DeleteOutlineOutlinedIcon fontSize="small" />
                            Borrar progreso guardado
                        </button>
                    </section>
                </div>
            </div>
        </dialog>
    );
}
