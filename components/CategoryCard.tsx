import Link from "next/link";
import { ArrowRight, CarIcon, DiamondIcon, HomeIcon, ShirtIcon } from "./Icons";

type Category = {
  title: string;
  description: string;
  image: string;
  kind:
    | "personal"
    | "realestate"
    | "car"
    | "collectibles"
    | "electronics"
    | "furniture"
    | "baby"
    | "bicycles"
    | "watches"
    | "tools"
    | "agriculture"
    | "transport"
    | "land"
    | "free"
    | "book"
    | "services"
    | "others";
};

type CategoryCardProps = {
  category: Category;
  categorySlug: string;
  buttonLabel: string;
  lang?: string;
};

const iconMap = {
  personal: ShirtIcon,
  realestate: HomeIcon,
  car: CarIcon,
  collectibles: DiamondIcon,
  electronics: DiamondIcon,
  furniture: HomeIcon,
  baby: ShirtIcon,
  bicycles: CarIcon,
  watches: DiamondIcon,
  tools: DiamondIcon,
  agriculture: HomeIcon,
  transport: CarIcon,
  land: HomeIcon,
  free: DiamondIcon,
  book: DiamondIcon,
  services: HomeIcon,
  others: ShirtIcon,
};

export function CategoryCard({ category, categorySlug, buttonLabel, lang = "pt" }: CategoryCardProps) {
  const Icon = iconMap[category.kind];
  const altPrefix = {
    pt: "Troca de objetos em Portugal",
    en: "Exchange items in Portugal",
    uk: "Обмін речей в Португалії",
  }[lang] ?? "Troca de objetos em Portugal";

  return (
    <Link href={`/exchange/${lang}/${encodeURIComponent(categorySlug)}`}
      className="category-card">
      <img
        className="category-card__image"
        src={category.image}
        alt={`${altPrefix} - ${category.title}`}
        loading="lazy"
      />
      <div className="category-card__overlay" />
      <div className="category-card__shade" />
      <div className="category-card__content">
        <div className="category-icon">
          <Icon size={25} />
        </div>
        <div>          
          <h3>{category.title}</h3>
          <p>{category.description}</p>
        </div>
        <span className="outline-pill category-card__button">
          {buttonLabel} <ArrowRight size={15} />
        </span>
      </div>
    </Link>
  );
}
