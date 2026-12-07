"use client";

import { useMemo, useEffect, useRef, useState } from "react";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import type { Carrera, Materia, EstadoMateria } from "../types";
import { obtenerMateriasVisibles, obtenerMateriasOptativas } from "../lib/diagrama";
import { BOTON_COPIAR } from "../lib/estilosBoton";
import { formatearTextoProgreso } from "../lib/textoProgreso";

export interface WidgetProgresoProps {
    carrera: Carrera;
    getEstado: (codigo: string) => EstadoMateria;
    getOptativaElegida?: (slotCodigo: string) => string | undefined;
}

function useNumeroAnimado(objetivo: number, duracion = 800) {
    const [mostrado, setMostrado] = useState(objetivo);
    const refAnterior = useRef(objetivo);
    const rafRef = useRef<number | null>(null);

    useEffect(() => {
        const from = refAnterior.current;
        const to = objetivo;
        if (from === to) return;

        const startTime = performance.now();

        const animar = (now: number) => {
            const elapsed = now - startTime;
            const progreso = Math.min(elapsed / duracion, 1);
            const eased = 1 - Math.pow(1 - progreso, 3);
            setMostrado(from + (to - from) * eased);

            if (progreso < 1) {
                rafRef.current = requestAnimationFrame(animar);
            } else {
                refAnterior.current = to;
            }
        };

        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(animar);

        return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
    }, [objetivo, duracion]);

    return mostrado;
}

const AYUDA_COPIAR = "Compartilo en un chat o consultalo con tu asistente de IA.";
const AVANCE_COPIADO = "Avance copiado";

export default function WidgetProgreso({ carrera, getEstado, getOptativaElegida }: WidgetProgresoProps) {
    const { materias, requisitos } = carrera;
    const [mensajeCopia, setMensajeCopia] = useState("");
    const temporizadorCopia = useRef<ReturnType<typeof setTimeout> | null>(null);
    const { aprobadas, total, pct, finalesPendientes } = useMemo(() => {
        const items = obtenerMateriasVisibles(materias);
        const opcionesPool = obtenerMateriasOptativas(materias);

        const estadoDeItem = (m: Materia): EstadoMateria => {
            if (m.esOptativa && m.grupoOptativa) {
                const elegida = getOptativaElegida?.(m.codigo);
                return elegida ? getEstado(elegida) : "pendiente";
            }
            return getEstado(m.codigo);
        };
        const gruposConSlot = new Set(
            items.map((m) => m.grupoOptativa).filter((g): g is string => Boolean(g))
        );
        const gruposSinSlot = [
            ...new Set(
                opcionesPool
                    .map((m) => m.grupoOptativa)
                    .filter((g): g is string => Boolean(g))
            ),
        ].filter((g) => !gruposConSlot.has(g));

        const grupoTieneEstado = (grupo: string, estado: EstadoMateria) =>
            opcionesPool.some(
                (m) => m.grupoOptativa === grupo && getEstado(m.codigo) === estado
            );

        const totalItems = items.length + gruposSinSlot.length + (requisitos?.length ?? 0);

        const aprobMaterias = items.filter(
            (m) => estadoDeItem(m) === "aprobada"
        ).length;

        const aprobGruposSinSlot = gruposSinSlot.filter(
            (g) => grupoTieneEstado(g, "aprobada")
        ).length;

        const aprobRequisitos = requisitos?.filter(
            (r) => getEstado(r.codigo) === "aprobada"
        ).length ?? 0;

        let pendientes = 0;
        items.forEach(m => {
            if (estadoDeItem(m) === "regular") pendientes++;
        });
        gruposSinSlot.forEach(g => {
            if (!grupoTieneEstado(g, "aprobada") && grupoTieneEstado(g, "regular")) pendientes++;
        });
        requisitos?.forEach(r => {
            if (getEstado(r.codigo) === "regular") pendientes++;
        });

        const cursadasAprobadas = aprobMaterias + aprobGruposSinSlot + aprobRequisitos;
        const porcentaje = totalItems === 0 ? 0 : (cursadasAprobadas / totalItems) * 100;
        return { aprobadas: cursadasAprobadas, total: totalItems, pct: porcentaje, finalesPendientes: pendientes };
    }, [materias, requisitos, getEstado, getOptativaElegida]);

    const pctAnimado = useNumeroAnimado(pct);

    useEffect(() => () => {
        if (temporizadorCopia.current !== null) clearTimeout(temporizadorCopia.current);
    }, []);

    async function copiarAvance() {
        let mensaje = AVANCE_COPIADO;
        try {
            await navigator.clipboard.writeText(formatearTextoProgreso(carrera, getEstado, getOptativaElegida));
        } catch {
            mensaje = "No se pudo copiar el avance";
        }
        setMensajeCopia(mensaje);
        if (temporizadorCopia.current !== null) clearTimeout(temporizadorCopia.current);
        temporizadorCopia.current = setTimeout(() => setMensajeCopia(""), 3500);
    }

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 flex flex-col gap-1.5 border-t border-slate-300 bg-white/95 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md dark:border-slate-700/60 dark:bg-black/95
            md:h-[80px] md:flex-row md:items-center md:gap-5 md:px-8 md:py-4">
            <div className="flex min-w-0 items-center gap-3 md:flex-1 md:gap-4">
                <div className="flex shrink-0 items-center gap-2">
                    <p className="hidden text-[10px] font-semibold uppercase tracking-widest text-slate-500 lg:block">
                        Avance
                    </p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold tabular-nums leading-none text-emerald-600 md:text-3xl lg:text-4xl dark:text-emerald-400">
                            {pctAnimado.toFixed(2)}
                        </span>
                        <span className="text-sm font-semibold text-emerald-600/70 md:text-lg dark:text-emerald-500/70">%</span>
                    </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="text-xs text-slate-600 md:hidden dark:text-slate-400">{aprobadas}/{total} aprobadas</p>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 md:h-2 dark:bg-slate-800">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-400 transition-all duration-700 ease-out"
                            style={{ width: `${pct}%` }}
                        />
                    </div>
                </div>

                <div className="hidden shrink-0 text-sm text-slate-600 md:block dark:text-slate-400">
                    <span className="font-semibold text-slate-900 dark:text-slate-200">{aprobadas}</span> de {total} materias aprobadas
                </div>
            </div>

            <div className="flex items-center gap-3 md:shrink-0 md:border-l md:border-slate-200 md:pl-5 dark:md:border-slate-800">
                {(aprobadas > 0 || finalesPendientes > 0) && (
                    <p className={`text-xs leading-tight font-medium ${finalesPendientes > 0
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-emerald-700 dark:text-emerald-400"}`}>
                        {finalesPendientes > 0
                            ? `${finalesPendientes} ${finalesPendientes === 1 ? "final pendiente" : "finales pendientes"}`
                            : "Finales al día"}
                    </p>
                )}
                <p className="hidden max-w-40 text-xs leading-4 text-slate-600 xl:block dark:text-slate-400">
                    {AYUDA_COPIAR}
                </p>
                <button
                    type="button"
                    title={AYUDA_COPIAR}
                    onClick={copiarAvance}
                    className={`${BOTON_COPIAR} ml-auto`}
                >
                    <ContentCopyOutlinedIcon className="size-3! shrink-0" />
                    <span>Copiar avance</span>
                </button>
            </div>
            <div role="status" className={mensajeCopia
                ? "absolute bottom-full right-3 mb-2 inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs leading-tight font-medium text-slate-700 md:right-8 dark:border-neutral-700 dark:bg-black dark:text-slate-200"
                : "sr-only"}
            >
                {mensajeCopia === AVANCE_COPIADO && <CheckOutlinedIcon className="size-3! shrink-0 text-emerald-700 dark:text-emerald-400" />}
                {mensajeCopia}
            </div>
        </div>
    );
}
