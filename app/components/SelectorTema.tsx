"use client";

import { useTheme } from "next-themes";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";

const TEMAS = [
  { valor: "system", nombre: "Dispositivo", Icono: DevicesOutlinedIcon },
  { valor: "light", nombre: "Claro", Icono: LightModeOutlinedIcon },
  { valor: "dark", nombre: "Oscuro", Icono: DarkModeOutlinedIcon },
] as const;

export function SelectorTema() {
  const { theme, setTheme } = useTheme();

  return (
    <fieldset className="grid w-full min-w-0 grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-neutral-800 dark:bg-neutral-950">
      <legend className="sr-only">Tema</legend>
      {TEMAS.map(({ valor, nombre, Icono }) => (
        <label key={valor} className="relative min-w-0">
          <input
            className="peer sr-only"
            type="radio"
            name="tema"
            value={valor}
            checked={(theme ?? "system") === valor}
            onChange={() => setTheme(valor)}
          />
          <span className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-md px-1 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-950 peer-checked:bg-white peer-checked:text-slate-900 peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-cyan-600 sm:flex-row sm:gap-1.5 dark:text-neutral-400 dark:hover:text-white dark:peer-checked:bg-neutral-800 dark:peer-checked:text-white">
            <Icono fontSize="small" />
            {nombre}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
