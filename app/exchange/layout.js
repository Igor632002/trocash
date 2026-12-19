import "../globals.css";
import "../home-footer.css";
import "../site-teal-theme.css";
import SetLang from "../components/SetLang.client";
import { getLocalizedMetadata } from "@/lib/seo";

export const metadata = {
  title: "Troca de coisas e serviços no Algarve – Faro, Lagos, Portimão",
  description:
    "Descubra oportunidades de troca de objetos e serviços em Faro, Lagos, Portimão e outras cidades do Algarve. Conecte-se com a comunidade local e troque sem dinheiro.",
  ...getLocalizedMetadata("/exchange", "pt"),
};

export default function ExchangeLayout({ children }) {
  return (
    <>
      <SetLang />
      {children}
    </>
  );
}
