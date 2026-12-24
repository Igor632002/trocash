import { getLocalizedMetadata } from "@/lib/seo";

export const metadata = {
  title: 'Обмін речей і послуг в Алгарве | troCASH',
  description: 'Знаходьте речі та послуги для обміну у Фару, Лагуші, Портімані та інших містах Алгарве. Долучайтеся до місцевої спільноти й обмінюйтеся без грошей.',
  keywords: ['обмін','Алгарве','спільнота','troCASH','локальний обмін'],
  ...getLocalizedMetadata("/", "uk"),
};

export default function UkLayout({ children }) {
  return <>{children}</>;
}

