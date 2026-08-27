import Image from "next/image";
import AppTabs from "@/components/AppTabs";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center gap-10 bg-white p-8 dark:bg-zinc-950">
      <Image
        src="/alaimo-labs-logo.svg"
        alt="Alaimo Labs"
        width={220}
        height={31}
        priority
        className="dark:invert"
      />
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          Priorizador de Features
        </h1>
        <p className="max-w-md text-zinc-600 dark:text-zinc-400">
          Captura una idea, puntúala con RICE y explora la matriz de impacto vs. esfuerzo.
        </p>
      </div>
      <AppTabs />
    </main>
  );
}
