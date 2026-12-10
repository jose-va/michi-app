import { CategorySelect } from "@/common/components/layout/product/CategorySelect";
import ProductSearch from "@/common/components/layout/product/ProductSearch";
import UberSync from "@/common/components/layout/product/UberSync";
import AllergenSelect from "@/common/components/layout/product/AllergenSelect";
import CartaDownloadButton from "@/common/components/layout/product/CartaDownloadButton";
import { UserService } from "@/service/UserService";
import ActivateButton from "@/common/components/layout/product/ActivateButton";
import SubcategoryChips from "@/common/components/layout/product/SubcategoryChips";

export default async function ProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await UserService.getProfile();

  return (
    <>
      <div className="mb-3 flex w-full flex-col gap-2.5">
        <div className="relative flex w-full items-center gap-2">
          <ProductSearch />
          <AllergenSelect />
          {user?.role === "ROLE_ADMIN" ? (
            <>
              {/* <ActivateButton /> */}
              {/* <UberSync /> */}
            </>
          ) : (
            <CartaDownloadButton />
          )}
        </div>
        <div className="flex w-full items-center gap-2.5 md:items-start">
          <CategorySelect />
          <SubcategoryChips />
        </div>
      </div>
      {children}
    </>
  );
}
