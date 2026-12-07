"use client";

import { useMemo, useState } from "react";
import ModalSeleccionOptativa from "./ModalSeleccionOptativa";
import { Materia, EstadoMateria } from "../types";
import {
    obtenerMateriasVisibles,
    obtenerMateriasOptativas,
} from "../lib/diagrama";
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

export interface ListaPlanProps {
    materias: Materia[];
    getEstado: (codigo: string) => EstadoMateria;
    handleCicloEstado: (codigo: string) => void;
    estaDesbloqueada: (codigo: string) => boolean;
    getOptativaElegida: (grupo: string) => string | undefined;
    setOptativaElegida: (grupo: string, codigo: string) => void;
}

const ETIQUETAS_ESTADO: Record<EstadoMateria, string> = {
    pendiente: "Pendiente",
    en_curso: "En curso",
    regular: "Regular",
    aprobada: "Aprobada",
};

const COLORES_ESTADO_TEXTO: Record<EstadoMateria, string> = {
    pendiente: "text-slate-500 dark:text-slate-400",
    en_curso: "text-cyan-700 dark:text-cyan-400 font-bold",
    regular: "text-amber-600 dark:text-amber-400",
    aprobada: "text-emerald-600 dark:text-emerald-400",
};

const SIGUIENTE_ESTADO: Record<EstadoMateria, EstadoMateria> = {
    pendiente: "en_curso",
    en_curso: "regular",
    regular: "aprobada",
    aprobada: "pendiente",
};

export default function ListaPlan({
    materias,
    getEstado,
    handleCicloEstado,
    estaDesbloqueada,
    getOptativaElegida,
    setOptativaElegida,
}: ListaPlanProps) {
    const [modalOptativa, setModalOptativa] = useState<{ slotCodigo: string; titulo: string; optativasPosibles: Materia[] } | null>(null);

    const materiasVisibles = useMemo(() => {
        const visibles = obtenerMateriasVisibles(materias);
        return visibles.map(m => {
            if (m.esOptativa && m.grupoOptativa && getOptativaElegida) {
                const optCodigo = getOptativaElegida(m.codigo);
                if (optCodigo) {
                    const optDetalles = materias.find(opt => opt.codigo === optCodigo);
                    if (optDetalles) {
                        return { ...m, correlativas: optDetalles.correlativas };
                    }
                }
            }
            return m;
        });
    }, [materias, getOptativaElegida]);

    const materiasOptativas = useMemo(() => obtenerMateriasOptativas(materias), [materias]);

    const agrupadasPorAnio = useMemo(() => {
        const grupos: Record<number, Record<number, Materia[]>> = {};
        for (const m of materiasVisibles) {
            if (!grupos[m.año]) grupos[m.año] = { 0: [], 1: [], 2: [] };
            grupos[m.año][m.cuatrimestre].push(m);
        }
        return grupos;
    }, [materiasVisibles]);

    const aniosOrdenados = Object.keys(agrupadasPorAnio).map(Number).sort((a, b) => a - b);

    const getLabelPeriodo = (cuatri: number) => {
        if (cuatri === 0) return "A";
        if (cuatri === 1) return "1C";
        return "2C";
    };

    return (
        <div className="w-full max-w-5xl mx-auto px-0 md:px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-32 pt-6">
            <div className="flex flex-col gap-12">
                {aniosOrdenados.map((anio) => {
                    const cuatris = agrupadasPorAnio[anio];
                    const periodosAMostrar = [0, 1, 2].filter(c => cuatris[c].length > 0);

                    return (
                        <div key={anio} className="flex flex-col md:border-l-4 md:border-cyan-500/30 md:pl-6">
                            <h2 className="text-2xl md:text-3xl font-bold text-cyan-700 dark:text-cyan-400 mb-4 md:mb-6 px-4 md:px-0">
                                {anio}° AÑO
                            </h2>
                            <div className="md:rounded-lg border-y md:border-x border-slate-200 dark:border-slate-800 shadow-sm lg:overflow-x-auto">
                                <table className="w-full table-fixed text-left text-sm text-slate-600 lg:table-auto dark:text-slate-400">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
                                        <tr>
                                            <th scope="col" className="hidden w-16 px-4 py-3 text-center font-semibold lg:table-cell">Período</th>
                                            <th scope="col" className="hidden px-4 py-3 font-semibold lg:table-cell">Código</th>
                                            <th scope="col" className="px-3 py-3 font-semibold lg:px-4">Materia</th>
                                            <th scope="col" className="hidden px-4 py-3 font-semibold lg:table-cell">Correlativas</th>
                                            <th scope="col" className="hidden px-4 py-3 font-semibold lg:table-cell">Estado</th>
                                            <th scope="col" className="w-28 px-2 py-3 text-right font-semibold lg:w-auto lg:px-4">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-[#0f1520]">
                                        {periodosAMostrar.map(cuatri => {
                                            const lblCuatri = getLabelPeriodo(cuatri);
                                            return cuatris[cuatri].map((materia) => {
                                                const isOptativa = materia.esOptativa && materia.grupoOptativa;
                                                const codigoOptElegida = isOptativa && getOptativaElegida ? getOptativaElegida(materia.codigo) : undefined;
                                                const optativasPosibles = isOptativa ? materiasOptativas.filter(m => m.grupoOptativa === materia.grupoOptativa) : [];
                                                const optativaDetalles = codigoOptElegida && optativasPosibles.length > 0
                                                    ? optativasPosibles.find(omp => omp.codigo === codigoOptElegida)
                                                    : null;

                                                const nombreAMostrar = optativaDetalles ? optativaDetalles.nombre : materia.nombre;
                                                const codigoAMostrar = optativaDetalles ? optativaDetalles.codigo : materia.codigo;
                                                const mostrarCodigo = codigoAMostrar !== nombreAMostrar;
                                                const tipoOptativa = materia.nombre.startsWith("Electiva") ? "electiva" : "optativa";
                                                const condicionAMostrar = optativaDetalles && optativaDetalles.correlativas.length > 0
                                                    ? optativaDetalles.correlativas.join(", ")
                                                    : materia.condicion || (materia.correlativas && materia.correlativas.length > 0 ? materia.correlativas.join(", ") : undefined);

                                                const estadoMostrar = optativaDetalles ? getEstado(optativaDetalles.codigo) : getEstado(materia.codigo);
                                                const isBloqueada = !estaDesbloqueada(materia.codigo);

                                                const getRowStyles = () => {
                                                    if (isBloqueada) return "bg-slate-50/50 dark:bg-[#0a0f18]/50 opacity-70 grayscale";
                                                    if (estadoMostrar === "aprobada") return "bg-emerald-50/30 dark:bg-emerald-950/20";
                                                    if (estadoMostrar === "regular") return "bg-amber-50/30 dark:bg-amber-950/20";
                                                    if (estadoMostrar === "en_curso") return "bg-cyan-50/50 dark:bg-cyan-950/20 border-l-4 border-cyan-600";
                                                    return "hover:bg-slate-50 dark:hover:bg-slate-800/50";
                                                };

                                                return (
                                                    <tr key={materia.codigo} className={`transition-colors ${getRowStyles()}`}>
                                                        <td className="hidden border-r border-slate-100 bg-slate-50/50 px-4 py-3 text-center font-bold text-slate-500 lg:table-cell dark:border-slate-800/50 dark:bg-slate-900/30 dark:text-slate-400">
                                                            {lblCuatri}
                                                        </td>
                                                        <td className="hidden whitespace-nowrap px-4 py-3 font-mono text-xs lg:table-cell">
                                                            {mostrarCodigo ? codigoAMostrar : ""}
                                                        </td>
                                                        <td className="px-3 py-3 font-medium text-slate-800 lg:px-4 dark:text-slate-200">
                                                            <div className={`flex items-start gap-1.5 ${isOptativa && !optativaDetalles ? "italic text-slate-500 dark:text-slate-400" : ""}`}>
                                                                <span className="min-w-0 wrap-anywhere">{nombreAMostrar}</span>
                                                                {isBloqueada && <LockOutlinedIcon fontSize="inherit" className="mt-0.5 shrink-0 text-slate-400" />}
                                                            </div>
                                                            <div className="mt-1 space-y-1 text-xs text-slate-500 lg:hidden dark:text-slate-400">
                                                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                                                    {mostrarCodigo && <span className="min-w-0 wrap-anywhere font-mono">{codigoAMostrar}</span>}
                                                                    <span>{lblCuatri === "A" ? "Anual" : lblCuatri}</span>
                                                                    <span className={`font-semibold ${COLORES_ESTADO_TEXTO[estadoMostrar]}`}>
                                                                        {ETIQUETAS_ESTADO[estadoMostrar]}
                                                                    </span>
                                                                </div>
                                                                {condicionAMostrar && <p className="wrap-anywhere">Req: {condicionAMostrar}</p>}
                                                            </div>
                                                        </td>
                                                        <td className="hidden max-w-xs truncate px-4 py-3 text-xs lg:table-cell" title={condicionAMostrar}>
                                                            {condicionAMostrar || "-"}
                                                        </td>
                                                        <td className="hidden whitespace-nowrap px-4 py-3 lg:table-cell">
                                                            <span className={`text-xs font-semibold uppercase tracking-wider ${COLORES_ESTADO_TEXTO[estadoMostrar]}`}>
                                                                {ETIQUETAS_ESTADO[estadoMostrar]}
                                                            </span>
                                                        </td>
                                                        <td className="px-2 py-2 text-right lg:px-4 lg:py-3">
                                                            <div className="flex items-center justify-end gap-1 lg:gap-2">
                                                                {isOptativa ? (
                                                                    <button
                                                                        onClick={() => {
                                                                            if (materia.grupoOptativa) {
                                                                                setModalOptativa({
                                                                                    slotCodigo: materia.codigo,
                                                                                    titulo: materia.nombre,
                                                                                    optativasPosibles: optativasPosibles
                                                                                });
                                                                            }
                                                                        }}
                                                                        className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 lg:size-9 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
                                                                        title={`${optativaDetalles ? "Cambiar" : "Elegir"} ${tipoOptativa}`}
                                                                    >
                                                                        <SettingsOutlinedIcon fontSize="small" />
                                                                    </button>
                                                                ) : null}

                                                                <button
                                                                    onClick={() => {
                                                                        if (!isBloqueada) {
                                                                            handleCicloEstado(optativaDetalles ? optativaDetalles.codigo : materia.codigo);
                                                                        }
                                                                    }}
                                                                    disabled={Boolean(isBloqueada || (isOptativa && !optativaDetalles))}
                                                                    className={`inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border shadow-sm transition-colors lg:size-9
                                                                        ${(isBloqueada || (isOptativa && !optativaDetalles))
                                                                            ? "cursor-not-allowed border-slate-200 text-slate-400 bg-slate-50 dark:border-slate-800 dark:text-slate-600 dark:bg-transparent opacity-50"
                                                                            : estadoMostrar === "pendiente"
                                                                                ? "border-slate-300 text-slate-500 bg-white hover:bg-slate-50 hover:text-slate-700 dark:border-slate-600 dark:text-slate-400 dark:bg-slate-800 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                                                                                : estadoMostrar === "en_curso"
                                                                                    ? "border-cyan-300 text-cyan-700 bg-cyan-50 hover:bg-cyan-100 dark:border-cyan-600/50 dark:text-cyan-500 dark:bg-cyan-950/30 dark:hover:bg-cyan-900/40"
                                                                                    : estadoMostrar === "regular"
                                                                                        ? "border-amber-300 text-amber-600 bg-amber-50 hover:bg-amber-100 dark:border-amber-600/50 dark:text-amber-500 dark:bg-amber-950/30 dark:hover:bg-amber-900/40"
                                                                                        : "border-emerald-300 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 dark:border-emerald-600/50 dark:text-emerald-500 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40"
                                                                        }
                                                                    `}
                                                                    title={isBloqueada ? "Materia bloqueada por correlativas" : `Cambiar a ${ETIQUETAS_ESTADO[SIGUIENTE_ESTADO[estadoMostrar]]}`}
                                                                >
                                                                    <SyncOutlinedIcon fontSize="small" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            });
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    );
                })}
            </div>

            {modalOptativa && (
                <ModalSeleccionOptativa
                    titulo={modalOptativa.titulo}
                    optativas={modalOptativa.optativasPosibles}
                    elegidasEnOtrosEspacios={materiasVisibles.filter(m => m.codigo !== modalOptativa.slotCodigo).map(m => getOptativaElegida(m.codigo))}
                    estaDesbloqueada={estaDesbloqueada}
                    onClose={() => setModalOptativa(null)}
                    onSelect={(codigo) => {
                        setOptativaElegida(modalOptativa.slotCodigo, codigo);
                        setModalOptativa(null);
                    }}
                    optativaActualElegida={getOptativaElegida(modalOptativa.slotCodigo)}
                />
            )}
        </div>
    );
}
