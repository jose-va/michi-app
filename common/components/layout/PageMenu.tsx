import { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { NavigationMenu } from "@/shadcn/components/navigation-menu";
import { TooltipProvider } from "@/shadcn/components/tooltip";
import ProfileAuth from "./user/ProfileAuth";
import AdminProfileTabs from "./user/AdminProfileTabs";
import UserProfileTabs from "./user/UserProfileTabs";
import type { User } from "@/common/types/user.types";
import { getRolePresentation } from "@/common/utils/profile-identity";
import NavLinks from "./NavLinks";
import SiteFooter from "./SiteFooter";

export default function PageMenu({
  children,
  user,
}: {
  children: ReactNode;
  user: User | null;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="fixed top-0 left-0 z-10 flex h-17 w-screen items-center justify-between bg-black/60 px-4 shadow-xl backdrop-blur-lg md:px-14">
        <div className="flex-1">
          <Link href="/">
            <Image
              src="/logos/logo_michi.webp"
              alt="Logo Michi"
              width={70}
              height={70}
              className="mt-2 cursor-pointer"
              loading="eager"
            />
          </Link>
        </div>

        <NavigationMenu>
          <NavLinks />
        </NavigationMenu>

        <div className="mr-2 ml-3 flex flex-none justify-end sm:ml-0 sm:flex-1">
          <ProfileAuth
            profileTabs={
              user === null ? null : getRolePresentation(user.role).panel === "admin" ? (
                <AdminProfileTabs user={user} />
              ) : (
                <UserProfileTabs user={user} />
              )
            }
          />
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 pt-24 pb-12">
        <TooltipProvider>{children}</TooltipProvider>
      </main>

      <SiteFooter />
    </div>
  );
}
