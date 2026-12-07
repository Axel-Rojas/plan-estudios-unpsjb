import type { Carrera, EstadoMateria, Materia } from "../types";
import {
    agruparMateriasPorCuatrimestre,
    contarMateriasAprobadas,
    crearMapaMaterias,
    obtenerCorrelativasPendientes,
    obtenerMateriasOptativas,
    obtenerMateriasVisibles,
    ordenarClavesGrupos,
    parsearCantidadRequerida,
} from "./diagrama";

const PERIODOS = ["Anual", "1.er cuatrimestre", "2.º cuatrimestre"];

function identificar({ codigo, nombre }: Pick<Materia, "codigo" | "nombre">): string {
    return `${codigo} — ${nombre}`;
}

export function formatearTextoProgreso(
    carrera: Carrera,
    getEstado: (codigo: string) => EstadoMateria,
    getOptativaElegida?: (codigo: string) => string | undefined,
): string {
    const visibles = obtenerMateriasVisibles(carrera.materias);
    const porCodigo = crearMapaMaterias(carrera.materias);
    const gruposConLugar = new Set(visibles.map((materia) => materia.grupoOptativa));
    const opcionesPorGrupo = new Map<string, Materia[]>();
    for (const optativa of obtenerMateriasOptativas(carrera.materias)) {
        if (!optativa.grupoOptativa) continue;
        const opciones = opcionesPorGrupo.get(optativa.grupoOptativa) ?? [];
        opciones.push(optativa);
        opcionesPorGrupo.set(optativa.grupoOptativa, opciones);
    }

    const cantidadAprobadas = contarMateriasAprobadas(carrera.materias, getEstado);
    const lineasPorEstado: Record<EstadoMateria, string[]> = {
        aprobada: [], regular: [], en_curso: [], pendiente: [],
    };

    function describirCondicion(condicion: string | undefined): string[] {
        if (!condicion) return [];
        const cantidad = parsearCantidadRequerida(condicion);
        if (cantidad === null) return [`Condición del plan: ${condicion}`];
        if (cantidadAprobadas >= cantidad) return [];
        return [`Requiere ${cantidad} materias aprobadas (tenés ${cantidadAprobadas})`];
    }

    function describirDisponibilidad(materia: Materia, condicion = materia.condicion): string {
        const correlativas = obtenerCorrelativasPendientes(materia.correlativas, getEstado).map((codigo) => {
            const correlativa = porCodigo.get(codigo);
            const estado = getEstado(codigo) === "en_curso" ? "en curso" : "pendiente";
            return `${correlativa ? identificar(correlativa) : codigo} (${estado})`;
        });
        const detalles = describirCondicion(condicion);
        if (correlativas.length) detalles.unshift(`Falta cumplir: ${correlativas.join(", ")}`);
        return detalles.length ? detalles.join(" · ") : "Habilitada según el plan de la app";
    }

    function agregarMateria(materia: Materia, lugar?: Materia) {
        const estado = getEstado(materia.codigo);
        const nombre = `${identificar(materia)}${lugar ? ` (${lugar.nombre})` : ""}`;
        const detalle = estado === "pendiente" ? ` · ${describirDisponibilidad(materia, lugar?.condicion ?? materia.condicion)}` : "";
        lineasPorEstado[estado].push(`• ${nombre}${detalle}`);
    }

    function describirOpciones(opciones: Materia[]): string[] {
        return opciones.map((opcion) => `   – ${identificar(opcion)} · ${describirDisponibilidad(opcion)}`);
    }

    const agrupadas = agruparMateriasPorCuatrimestre(visibles);
    for (const clave of ordenarClavesGrupos(agrupadas)) {
        const [año, cuatrimestre] = clave.split("-").map(Number);
        const inicioPendientes = lineasPorEstado.pendiente.length;
        for (const materia of agrupadas[clave]) {
            if (!materia.esOptativa || !materia.grupoOptativa) {
                agregarMateria(materia);
                continue;
            }
            const codigoElegido = getOptativaElegida?.(materia.codigo);
            const elegida = codigoElegido ? porCodigo.get(codigoElegido) : undefined;
            if (elegida) {
                agregarMateria(elegida, materia);
                continue;
            }
            if (getEstado(materia.codigo) !== "pendiente") {
                agregarMateria(materia);
            }
            const opciones = opcionesPorGrupo.get(materia.grupoOptativa) ?? [];
            const condiciones = describirCondicion(materia.condicion);
            lineasPorEstado.pendiente.push(
                `• ${identificar(materia)} · Falta elegir una optativa${condiciones.length ? ` · ${condiciones.join(" · ")}` : ""}`,
                ...describirOpciones(opciones),
            );
        }
        if (lineasPorEstado.pendiente.length > inicioPendientes) {
            lineasPorEstado.pendiente.splice(inicioPendientes, 0,
                ...(inicioPendientes ? [""] : []), `*${año}.º año · ${PERIODOS[cuatrimestre]}*`,
            );
        }
    }

    for (const [grupo, opciones] of opcionesPorGrupo) {
        if (gruposConLugar.has(grupo)) continue;
        const registradas = opciones.filter((opcion) => getEstado(opcion.codigo) !== "pendiente");
        if (registradas.length) {
            registradas.forEach((opcion) => agregarMateria(opcion));
        } else {
            lineasPorEstado.pendiente.push("", `• Falta una optativa del grupo ${grupo}`, ...describirOpciones(opciones));
        }
    }

    const requisitosCumplidos: string[] = [];
    const requisitosPendientes: string[] = [];
    for (const requisito of carrera.requisitos ?? []) {
        if (getEstado(requisito.codigo) === "aprobada") {
            requisitosCumplidos.push(`• ${identificar(requisito)}`);
        } else {
            requisitosPendientes.push(`• ${[identificar(requisito), ...describirCondicion(requisito.condicion)].join(" · ")}`);
        }
    }

    const { aprobada, regular, en_curso, pendiente } = lineasPorEstado;
    const secciones: [string, string[]][] = [
        ["Materias aprobadas", aprobada],
        ["Finales pendientes", regular],
        ["Materias en curso", en_curso],
        ["Materias que me faltan", pendiente],
        ["Requisitos complementarios cumplidos", requisitosCumplidos],
        ["Requisitos complementarios pendientes", requisitosPendientes],
    ];
    return [
        `*Mi avance en ${carrera.nombre}*\n${["UNPSJB", carrera.facultad, carrera.sede, carrera.plan].filter(Boolean).join(" · ")}`,
        ...secciones.filter(([, lineas]) => lineas.length).map(([titulo, lineas]) => `*${titulo}*\n${lineas.join("\n").trim()}`),
    ].join("\n\n");
}
