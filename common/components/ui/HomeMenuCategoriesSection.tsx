import { montserrat } from "@/app/fonts/font";
import { HomeMenuCategoryCard } from "@/common/components/ui/HomeMenuCategoryCard";
import {
  HOME_MENU_SECTION_ID,
  type HomeMenuCategoryItem,
} from "@/common/utils/home-menu-categories";

interface HomeMenuCategoriesSectionProps {
  title: string;
  items: readonly HomeMenuCategoryItem[];
}

export function HomeMenuCategoriesSection({
  title,
  items,
}: HomeMenuCategoriesSectionProps) {
  return (
    <section
      id={HOME_MENU_SECTION_ID}
      aria-label="Carta de Michi Sushi"
      className="mt-8 w-full bg-transparent md:mt-12"
    >
      <h2
        className={`${montserrat.className} mb-6 text-4xl font-extrabold tracking-tight text-white uppercase md:mb-8 md:text-5xl`}
      >
        {title}
      </h2>

      <ul
        aria-label="Categorías de la carta"
        className="grid w-full grid-cols-1 auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5"
      >
        {items.map((item, index) => (
          <li
            key={item.slug}
            className={`${item.gridSpanClass} min-h-[11rem] sm:min-h-[12rem] lg:min-h-[13.5rem]`}
          >
            <HomeMenuCategoryCard item={item} index={index} />
          </li>
        ))}
      </ul>
    </section>
  );
}
