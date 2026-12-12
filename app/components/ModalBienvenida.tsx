"use client";

import { BOTON_PRINCIPAL } from "../lib/estilosBoton";

import { useState } from "react";
import Image from "next/image";
import type { Carrera } from "../types";
import { FACULTAD_NOMBRES } from "../data";

export interface ModalBienvenidaProps {
    carreras: Carrera[];
    onSeleccionar: (carrera: Carrera) => void;
}

export default function ModalBienvenida({
    carreras,
    onSeleccionar,
}: ModalBienvenidaProps) {
    const facultades = [...new Set(carreras.map((c) => c.facultad))].sort((a, b) =>
        (FACULTAD_NOMBRES[a] || a).localeCompare(FACULTAD_NOMBRES[b] || b)
    );
    const [facultadSeleccionada, setFacultadSeleccionada] = useState("");
    const [nombreCarreraSeleccionada, setNombreCarreraSeleccionada] = useState("");

    const carrerasPorFacultad = carreras
        .filter((c) => c.facultad === facultadSeleccionada)
        .sort((a, b) => a.nombre.localeCompare(b.nombre));

    const handleContinuar = () => {
        const carrera = carreras.find((c) => c.nombre === nombreCarreraSeleccionada);
        if (carrera) onSeleccionar(carrera);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm dark:bg-black/70">
            <div className="max-h-[92dvh] overflow-y-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl dark:border-neutral-800 dark:bg-black">
                <div className="mb-6">
                    <div className="mb-5 flex items-center gap-3 text-sm font-semibold tracking-widest text-cyan-800 dark:text-cyan-300">
                        <Image src="/logo192.png" alt="" width={44} height={44} className="rounded-full" />
                        UNPSJB
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Elegí tu plan de estudios</h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        Seleccioná tu facultad y carrera para ver las materias y sus correlativas.
                    </p>
                </div>

                <div className="mb-4">
                    <label htmlFor="Facultad" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        Facultad
                    </label>
                    <select
                        id="Facultad"
                        value={facultadSeleccionada}
                        onChange={(e) => {
                            setFacultadSeleccionada(e.target.value);
                            setNombreCarreraSeleccionada("");
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-700
              outline-none transition-colors hover:border-slate-400 focus:border-cyan-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-slate-200 dark:hover:border-slate-500"
                    >
                        <option value="">Seleccionar facultad...</option>
                        {facultades.map((f) => (
                            <option key={f} value={f}>
                                {FACULTAD_NOMBRES[f] || f}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="mb-6">
                    <label htmlFor="Carrera" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        Carrera
                    </label>
                    <select
                        id="Carrera"
                        value={nombreCarreraSeleccionada}
                        onChange={(e) => setNombreCarreraSeleccionada(e.target.value)}
                        disabled={!facultadSeleccionada}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-700
              outline-none transition-colors hover:border-slate-400 focus:border-cyan-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-slate-200 dark:hover:border-slate-500
              disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <option value="" disabled>Seleccionar carrera...</option>
                        {carrerasPorFacultad.map((c) => (
                            <option key={c.nombre} value={c.nombre}>
                                {c.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    onClick={handleContinuar}
                    disabled={!nombreCarreraSeleccionada}
                    className={BOTON_PRINCIPAL + " w-full"}
                >
                    Comenzar
                </button>
            </div>
        </div>
    );
}
