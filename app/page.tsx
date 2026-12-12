"use client";

import { useState, useEffect, useMemo } from "react";
import type { Carrera } from "./types";
import { useProgresoUsuario, STORAGE_KEY } from "./hooks/useProgresoUsuario";
import Header from "./components/Header";
import DiagramaPlan from "./components/DiagramaPlan";
import ListaPlan from "./components/ListaPlan";
import GuiaPlan from "./components/GuiaPlan";
import ModalBienvenida from "./components/ModalBienvenida";
import ModalConfiguracion from "./components/ModalConfiguracion";
import carrerasPorFacultad from "./data";
import WidgetProgreso from "./components/WidgetProgreso";
import SeccionRequisitos from "./components/SeccionRequisitos";
import { ContactModal, CodeModal, ConfirmarBorradoModal } from "./components/ModalInfo";
import { contarMateriasAprobadas } from "./lib/diagrama";
import { BOTON_PRINCIPAL } from "./lib/estilosBoton";

const carreras = Object.values(carrerasPorFacultad).flat();

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [showBienvenida, setShowBienvenida] = useState(false);
  const [carreraVista, setCarreraVista] = useState<string>();
  const [vistaModo, setVistaModo] = useState<"diagrama" | "lista">("diagrama");
  const [configuracion, setConfiguracion] = useState<"general" | "planes" | null>(null);
  const [showContact, setShowContact] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showConfirmarBorrado, setShowConfirmarBorrado] = useState(false);

  const {
    progreso,
    getEstado,
    handleCicloEstado,
    setCarrera,
    estaDesbloqueada,
    getOptativaElegida,
    setOptativaElegida,
  } = useProgresoUsuario(carreraVista, carreras);

  useEffect(() => {
    setMounted(true);
    if (!localStorage.getItem("plan-estudios-progress")) {
      setShowBienvenida(true);
    }
  }, []);

  const nombreCarreraAMostrar = carreraVista !== undefined ? carreraVista : progreso.carreraId;

  const carreraSeleccionada: Carrera | null =
    carreras.find((c) => c.nombre === nombreCarreraAMostrar) ?? null;

  const conteoAprobadas = useMemo(
    () => carreraSeleccionada ? contarMateriasAprobadas(carreraSeleccionada.materias, getEstado) : 0,
    [carreraSeleccionada, getEstado]
  );

  const handleBorrarDatos = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  const handleSeleccionarCarreraOnboarding = (carrera: Carrera) => {
    setCarrera(carrera.nombre, carrera.facultad);
    setCarreraVista(undefined);
    setShowBienvenida(false);
    setShowInstructions(true);
  };

  if (!mounted) {
    return <div className="min-h-screen bg-slate-50 dark:bg-black" />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      {showBienvenida && (
        <ModalBienvenida
          carreras={carreras}
          onSeleccionar={handleSeleccionarCarreraOnboarding}
        />
      )}

      <Header
        carreraSeleccionada={carreraSeleccionada}
        vistaModo={vistaModo}
        onCambiarVista={setVistaModo}
        onAbrirConfiguracion={() => setConfiguracion("general")}
        onExplorarPlanes={() => setConfiguracion("planes")}
        onVerCodigo={() => setShowCode(true)}
        onVerContacto={() => setShowContact(true)}
        onVerInstrucciones={() => setShowInstructions(true)}
      />

      {carreraSeleccionada ? (
        <>
          {vistaModo === "diagrama" ? (
            <DiagramaPlan
              materias={carreraSeleccionada.materias}
              getEstado={getEstado}
              handleCicloEstado={handleCicloEstado}
              estaDesbloqueada={(codigo) => estaDesbloqueada(codigo, carreraSeleccionada.materias)}
              getOptativaElegida={getOptativaElegida}
              setOptativaElegida={setOptativaElegida}
            />
          ) : (
            <ListaPlan
              materias={carreraSeleccionada.materias}
              getEstado={getEstado}
              handleCicloEstado={handleCicloEstado}
              estaDesbloqueada={(codigo) => estaDesbloqueada(codigo, carreraSeleccionada.materias)}
              getOptativaElegida={getOptativaElegida}
              setOptativaElegida={setOptativaElegida}
            />
          )}
          {carreraSeleccionada.requisitos && carreraSeleccionada.requisitos.length > 0 && (
            <SeccionRequisitos
              requisitos={carreraSeleccionada.requisitos}
              getEstado={getEstado}
              handleCicloEstado={(codigo) => handleCicloEstado(codigo, true)}
              conteoAprobadas={conteoAprobadas}
            />
          )}
          <WidgetProgreso
            key={carreraSeleccionada.nombre}
            carrera={carreraSeleccionada}
            getEstado={getEstado}
            getOptativaElegida={getOptativaElegida}
          />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 px-4 py-20">
          <p className="text-center text-slate-600 dark:text-slate-400">
            Seleccioná una carrera para ver el plan de estudios
          </p>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setConfiguracion("planes")}
            className={BOTON_PRINCIPAL}
          >
            Explorar planes
          </button>
        </div>
      )}

      {configuracion && (
        <ModalConfiguracion
          carreras={carreras}
          carreraSeleccionada={carreraSeleccionada}
          tieneCarreraGuardada={Boolean(progreso.carreraId)}
          enfocarPlanes={configuracion === "planes"}
          onSeleccionarCarrera={(carrera) => setCarreraVista(carrera.nombre)}
          onCerrar={() => setConfiguracion(null)}
          onBorrarProgreso={() => setShowConfirmarBorrado(true)}
        />
      )}
      <CodeModal isOpen={showCode} onClose={() => setShowCode(false)} />
      <ContactModal isOpen={showContact} onClose={() => setShowContact(false)} />
      {showInstructions && <GuiaPlan onClose={() => setShowInstructions(false)} />}
      <ConfirmarBorradoModal
        isOpen={showConfirmarBorrado}
        onClose={() => setShowConfirmarBorrado(false)}
        onConfirm={handleBorrarDatos}
      />
    </div>
  );
}
