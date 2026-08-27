"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type MatrixPoint = {
  id: string;
  title: string;
  impact: number;
  effort: number;
};

const CHART_SIZE = 480;
const PADDING = 40;
const PLOT_SIZE = CHART_SIZE - PADDING * 2;
const MID = PADDING + PLOT_SIZE / 2;

// Devuelve la posición relativa (0 a 1) de un valor dentro de su rango.
// Si todos los puntos comparten el mismo valor, los centra en vez de amontonarlos en el borde.
function ratio(value: number, min: number, max: number) {
  if (max - min === 0) return 0.5;
  return (value - min) / (max - min);
}

export default function FeatureMatrix() {
  const [points, setPoints] = useState<MatrixPoint[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadFeatures() {
      const { data, error } = await supabase
        .from("features")
        .select("id, title, impact, effort");

      if (!active) return;

      if (error) {
        setError("No se pudieron cargar las features. Intenta de nuevo.");
        return;
      }

      setPoints(data ?? []);
    }

    loadFeatures();

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <div className="w-full max-w-2xl rounded-lg border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
        {error}
      </div>
    );
  }

  if (points === null) {
    return (
      <div className="flex w-full max-w-2xl flex-col items-center gap-3 rounded-lg border border-zinc-200 bg-white p-10 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900 dark:border-zinc-700 dark:border-t-zinc-50" />
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Cargando matriz...</p>
      </div>
    );
  }

  if (points.length === 0) {
    return (
      <div className="w-full max-w-2xl rounded-lg border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Todavía no hay features cargadas. Agrega una desde la pestaña
          &quot;Nueva feature&quot; para verla en la matriz.
        </p>
      </div>
    );
  }

  const effortValues = points.map((p) => p.effort);
  const impactValues = points.map((p) => p.impact);
  const effortMin = Math.min(...effortValues);
  const effortMax = Math.max(...effortValues);
  const impactMin = Math.min(...impactValues);
  const impactMax = Math.max(...impactValues);

  function toX(effort: number) {
    return PADDING + ratio(effort, effortMin, effortMax) * PLOT_SIZE;
  }

  function toY(impact: number) {
    // Y invertido: mayor impacto = más arriba (en SVG, las coordenadas crecen hacia abajo).
    return PADDING + (1 - ratio(impact, impactMin, impactMax)) * PLOT_SIZE;
  }

  const hovered = points.find((p) => p.id === hoveredId) ?? null;

  return (
    <div className="w-full max-w-2xl rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Matriz Impacto vs. Esfuerzo
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Pasa el mouse sobre un punto para ver el título de la feature.
      </p>

      <div className="relative mt-6">
        <svg
          viewBox={`0 0 ${CHART_SIZE} ${CHART_SIZE}`}
          className="w-full select-none"
          role="img"
          aria-label="Matriz de impacto versus esfuerzo"
        >
          {/* Fondos de cuadrante */}
          <rect x={PADDING} y={PADDING} width={PLOT_SIZE / 2} height={PLOT_SIZE / 2} className="fill-emerald-50 dark:fill-emerald-950/40" />
          <rect x={MID} y={PADDING} width={PLOT_SIZE / 2} height={PLOT_SIZE / 2} className="fill-amber-50 dark:fill-amber-950/40" />
          <rect x={PADDING} y={MID} width={PLOT_SIZE / 2} height={PLOT_SIZE / 2} className="fill-zinc-100 dark:fill-zinc-800/40" />
          <rect x={MID} y={MID} width={PLOT_SIZE / 2} height={PLOT_SIZE / 2} className="fill-red-50 dark:fill-red-950/40" />

          {/* Divisores de cuadrante */}
          <line x1={MID} y1={PADDING} x2={MID} y2={CHART_SIZE - PADDING} strokeDasharray="4 4" className="stroke-zinc-300 dark:stroke-zinc-600" />
          <line x1={PADDING} y1={MID} x2={CHART_SIZE - PADDING} y2={MID} strokeDasharray="4 4" className="stroke-zinc-300 dark:stroke-zinc-600" />

          {/* Ejes */}
          <line x1={PADDING} y1={PADDING} x2={PADDING} y2={CHART_SIZE - PADDING} className="stroke-zinc-400 dark:stroke-zinc-600" />
          <line x1={PADDING} y1={CHART_SIZE - PADDING} x2={CHART_SIZE - PADDING} y2={CHART_SIZE - PADDING} className="stroke-zinc-400 dark:stroke-zinc-600" />

          {/* Etiquetas de cuadrante */}
          <text x={PADDING + 8} y={PADDING + 18} className="fill-emerald-700 text-[11px] font-medium dark:fill-emerald-400">
            Quick Wins
          </text>
          <text x={CHART_SIZE - PADDING - 8} y={PADDING + 18} textAnchor="end" className="fill-amber-700 text-[11px] font-medium dark:fill-amber-400">
            Big Bets
          </text>
          <text x={PADDING + 8} y={CHART_SIZE - PADDING - 8} className="fill-zinc-600 text-[11px] font-medium dark:fill-zinc-400">
            Fill-ins
          </text>
          <text x={CHART_SIZE - PADDING - 8} y={CHART_SIZE - PADDING - 8} textAnchor="end" className="fill-red-700 text-[11px] font-medium dark:fill-red-400">
            Time Sinks
          </text>

          {/* Etiquetas de ejes */}
          <text x={CHART_SIZE / 2} y={CHART_SIZE - 8} textAnchor="middle" className="fill-zinc-500 text-[11px] dark:fill-zinc-400">
            Effort (bajo → alto)
          </text>
          <text x={14} y={CHART_SIZE / 2} textAnchor="middle" transform={`rotate(-90 14 ${CHART_SIZE / 2})`} className="fill-zinc-500 text-[11px] dark:fill-zinc-400">
            Impact (bajo → alto)
          </text>

          {/* Puntos */}
          {points.map((point) => (
            <circle
              key={point.id}
              cx={toX(point.effort)}
              cy={toY(point.impact)}
              r={hoveredId === point.id ? 7 : 5}
              className="cursor-pointer fill-indigo-500 stroke-white transition-all dark:stroke-zinc-900"
              strokeWidth={1.5}
              onMouseEnter={() => setHoveredId(point.id)}
              onMouseLeave={() => setHoveredId((current) => (current === point.id ? null : current))}
            >
              <title>{point.title}</title>
            </circle>
          ))}
        </svg>

        {hovered && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-[calc(100%+10px)] whitespace-nowrap rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white shadow-lg dark:bg-zinc-50 dark:text-zinc-900"
            style={{
              left: `${(toX(hovered.effort) / CHART_SIZE) * 100}%`,
              top: `${(toY(hovered.impact) / CHART_SIZE) * 100}%`,
            }}
          >
            {hovered.title}
          </div>
        )}
      </div>
    </div>
  );
}
