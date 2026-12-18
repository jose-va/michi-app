import { User } from "@/common/types/user.types";
import {
  getInitial,
  getRolePresentation,
} from "@/common/utils/profile-identity";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/shadcn/components/avatar";

import { ShieldCheck, UserIcon } from "lucide-react";

// Avatar del disparador (spec 012, RF-32 a RF-34): foto decorativa, inicial
// común con la cabecera y distintivo oculto; el rol solo se anuncia en el
// nombre accesible del disparador (RF-30).
export default function ProfileAvatar({ user }: { user: User }) {
  const initial = getInitial(user.name, user.email);
  const hasPicture =
    typeof user.picture === "string" && user.picture.trim() !== "";
  const { badge } = getRolePresentation(user.role);

  return (
    <Avatar className="hover:scale-105 hover:cursor-pointer">
      {hasPicture ? <AvatarImage src={user.picture} alt="" /> : null}
      <AvatarFallback>
        {initial ?? <UserIcon aria-hidden="true" className="size-4" />}
      </AvatarFallback>
      {badge === "admin" ? (
        <AvatarBadge
          aria-hidden="true"
          data-badge="admin"
          className="size-3.5! bg-transparent bg-radial from-michi-aqua from-15% to-michi-teal to-70% bg-blend-normal text-zinc-950"
        >
          <ShieldCheck className="size-3!" strokeWidth={3.5} />
        </AvatarBadge>
      ) : (
        <AvatarBadge
          aria-hidden="true"
          data-badge="user"
          className="bg-green-600"
        />
      )}
    </Avatar>
  );
}
