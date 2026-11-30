import type { User } from "@/common/types/user.types";
import {
  getInitial,
  getUsableEmail,
  getUsableName,
} from "@/common/utils/profile-identity";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/shadcn/components/avatar";
import { TooltipProvider } from "@/shadcn/components/tooltip";
import { UserIcon } from "lucide-react";
import TruncatedLine from "./TruncatedLine";

// Cabecera del panel con sesión (spec 012, RF-32, RF-33, RF-40 a RF-45,
// RNF-7). Tiene su propio TooltipProvider: el de PageMenu solo cubre `main`.
export default function ProfileHeader({ user }: { user: User }) {
  const name = getUsableName(user.name);
  const email = getUsableEmail(user.email);
  const initial = getInitial(user.name, user.email);
  const hasPicture =
    typeof user.picture === "string" && user.picture.trim() !== "";

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Avatar className="size-12">
        {hasPicture ? <AvatarImage src={user.picture} alt="" /> : null}
        <AvatarFallback>
          {initial ?? <UserIcon aria-hidden="true" className="size-5" />}
        </AvatarFallback>
      </Avatar>
      {name || email ? (
        <TooltipProvider>
          <div className="min-w-0 flex-1">
            {name ? <TruncatedLine text={name} className="font-medium" /> : null}
            {email ? (
              <TruncatedLine
                text={email}
                className="text-sm text-muted-foreground"
              />
            ) : null}
          </div>
        </TooltipProvider>
      ) : null}
    </div>
  );
}
