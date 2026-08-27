"use client";

import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";

type Status = "idea" | "en_evaluacion" | "priorizada" | "en_desarrollo" | "lanzada";

const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "idea", label: "Idea" },
  { value: "en_evaluacion", label: "En evaluación" },
  { value: "priorizada", label: "Priorizada" },
  { value: "en_desarrollo", label: "En desarrollo" },
  { value: "lanzada", label: "Lanzada" },
];

const IMPACT_OPTIONS = [
  { value: "0.25", label: "Mínimo (0.25)" },
  { value: "0.5", label: "Bajo (0.5)" },
  { value: "1", label: "Medio (1)" },
  { value: "2", label: "Alto (2)" },
  { value: "3", label: "Masivo (3)" },
];

const CONFIDENCE_OPTIONS = [
  { value: "0.5", label: "Baja (50%)" },
  { value: "0.8", label: "Media (80%)" },
  { value: "1", label: "Alta (100%)" },
];

type FormValues = {
  title: string;
  description: string;
  category: string;
  status: Status;
  reach: string;
  impact: string;
  confidence: string;
  effort: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  title: "",
  description: "",
  category: "",
  status: "idea",
  reach: "",
  impact: "",
  confidence: "",
  effort: "",
};

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (values.title.trim().length < 3) {
    errors.title = "El título debe tener al menos 3 caracteres.";
  } else if (values.title.trim().length > 80) {
    errors.title = "El título no puede superar los 80 caracteres.";
  }

  if (values.description.trim().length < 10) {
    errors.description = "Agrega una descripción de al menos 10 caracteres.";
  }

  if (values.category.trim().length < 2) {
    errors.category = "Indica una categoría (ej: onboarding, checkout).";
  }

  const reach = Number(values.reach);
  if (!values.reach || !Number.isInteger(reach) || reach <= 0) {
    errors.reach = "Ingresa un número entero de personas mayor a 0.";
  }

  if (!values.impact) {
    errors.impact = "Selecciona el impacto esperado.";
  }

  if (!values.confidence) {
    errors.confidence = "Selecciona el nivel de confianza.";
  }

  const effort = Number(values.effort);
  if (!values.effort || Number.isNaN(effort) || effort <= 0) {
    errors.effort = "Ingresa el esfuerzo en persona-meses (mayor a 0).";
  }

  return errors;
}

function calculateRiceScore(values: FormValues): number {
  const reach = Number(values.reach);
  const impact = Number(values.impact);
  const confidence = Number(values.confidence);
  const effort = Number(values.effort);
  return (reach * impact * confidence) / effort;
}

const inputClasses =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-400 dark:focus:ring-zinc-400";

const labelClasses = "text-sm font-medium text-zinc-700 dark:text-zinc-300";

const errorClasses = "text-sm text-red-600 dark:text-red-400";

export default function FeatureForm() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<"idle" | "submitting" | "success">("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{ title: string; score: number } | null>(null);

  function handleChange<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitState("submitting");
    setSubmitError(null);

    const { data, error } = await supabase
      .from("features")
      .insert({
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category.trim(),
        status: values.status,
        reach: Number(values.reach),
        impact: Number(values.impact),
        confidence: Number(values.confidence),
        effort: Number(values.effort),
      })
      .select("title, rice_score")
      .single();

    if (error) {
      setSubmitError("No se pudo guardar la feature. Intenta de nuevo en unos segundos.");
      setSubmitState("idle");
      return;
    }

    setLastResult({
      title: data?.title ?? values.title.trim(),
      score: data?.rice_score ?? calculateRiceScore(values),
    });
    setSubmitState("success");
  }

  function handleReset() {
    setValues(initialValues);
    setErrors({});
    setSubmitError(null);
    setLastResult(null);
    setSubmitState("idle");
  }

  if (submitState === "success" && lastResult) {
    return (
      <div className="w-full max-w-lg rounded-lg border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
          Idea guardada
        </p>
        <h2 className="mt-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {lastResult.title}
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Score RICE: <span className="font-mono font-medium">{lastResult.score.toFixed(2)}</span>
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="mt-6 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Agregar otra idea
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full max-w-lg rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Nueva feature
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Completa los datos para priorizarla con RICE.
      </p>

      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="title" className={labelClasses}>
            Título
          </label>
          <input
            id="title"
            type="text"
            value={values.title}
            onChange={(e) => handleChange("title", e.target.value)}
            className={inputClasses}
            placeholder="Ej: Onboarding guiado para nuevos usuarios"
          />
          {errors.title && <p className={errorClasses}>{errors.title}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="description" className={labelClasses}>
            Descripción
          </label>
          <textarea
            id="description"
            value={values.description}
            onChange={(e) => handleChange("description", e.target.value)}
            className={`${inputClasses} min-h-24 resize-y`}
            placeholder="¿Qué problema resuelve esta feature?"
          />
          {errors.description && <p className={errorClasses}>{errors.description}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="category" className={labelClasses}>
              Categoría
            </label>
            <input
              id="category"
              type="text"
              value={values.category}
              onChange={(e) => handleChange("category", e.target.value)}
              className={inputClasses}
              placeholder="Ej: onboarding"
            />
            {errors.category && <p className={errorClasses}>{errors.category}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="status" className={labelClasses}>
              Estado
            </label>
            <select
              id="status"
              value={values.status}
              onChange={(e) => handleChange("status", e.target.value as Status)}
              className={inputClasses}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <p className={labelClasses}>Puntuación RICE</p>

          <div className="mt-3 grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="reach" className={labelClasses}>
                Reach (personas / trimestre)
              </label>
              <input
                id="reach"
                type="number"
                min={1}
                step={1}
                value={values.reach}
                onChange={(e) => handleChange("reach", e.target.value)}
                className={inputClasses}
                placeholder="Ej: 500"
              />
              {errors.reach && <p className={errorClasses}>{errors.reach}</p>}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="effort" className={labelClasses}>
                Effort (persona-meses)
              </label>
              <input
                id="effort"
                type="number"
                min={0.1}
                step={0.1}
                value={values.effort}
                onChange={(e) => handleChange("effort", e.target.value)}
                className={inputClasses}
                placeholder="Ej: 1.5"
              />
              {errors.effort && <p className={errorClasses}>{errors.effort}</p>}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="impact" className={labelClasses}>
                Impact
              </label>
              <select
                id="impact"
                value={values.impact}
                onChange={(e) => handleChange("impact", e.target.value)}
                className={inputClasses}
              >
                <option value="">Selecciona...</option>
                {IMPACT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.impact && <p className={errorClasses}>{errors.impact}</p>}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="confidence" className={labelClasses}>
                Confidence
              </label>
              <select
                id="confidence"
                value={values.confidence}
                onChange={(e) => handleChange("confidence", e.target.value)}
                className={inputClasses}
              >
                <option value="">Selecciona...</option>
                {CONFIDENCE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.confidence && <p className={errorClasses}>{errors.confidence}</p>}
            </div>
          </div>
        </div>

        {submitError && <p className={errorClasses}>{submitError}</p>}

        <button
          type="submit"
          disabled={submitState === "submitting"}
          className="mt-2 w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {submitState === "submitting" ? "Guardando..." : "Guardar feature"}
        </button>
      </div>
    </form>
  );
}
