import { createFileRoute } from "@tanstack/react-router";
import { CrystalQuest } from "@/components/game/CrystalQuest";

const TITLE = "Crystal Quest — Jogo de plataforma 2D em pixel art";
const DESCRIPTION =
  "Atravesse a Floresta Encantada, colete cristais mágicos e derrote monstrinhos neste jogo de plataforma 16 bits que roda direto no navegador.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CrystalQuest,
});
