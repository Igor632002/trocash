import { getLocalizedMetadata } from "@/lib/seo";

export const metadata = {
  title: 'Обмін речей та послуг в Фару, Лагуш, Портімано, Албуфейра, Тавіра, Ольяо, Луле, Сілвеш та Віла-Реал-де-Санту-Антоніоє',
  description: 'Знаходьте речі та послуги для обміну у Фару, Лагуші, Портімані та інших містах Алгарве. З’єднуйтеся з місцевою спільнотою та обмінюйтеся без грошей.',
  keywords: ['обмін','Алгарве','спільнота','troCASH','локальний обмін'],
  ...getLocalizedMetadata("/", "uk"),
};

export default function UkLayout({ children }) {
  return <>{children}</>;
}

