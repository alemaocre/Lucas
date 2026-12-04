"use client";

import { useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ProfileAvatarProps {
  src?: string | null;
  name: string;
  initials: string;
}

const fallbackImage = "/images/profile-avatar.jpg";

export const ProfileAvatar = ({ src, name, initials }: ProfileAvatarProps) => {
  const [imageSrc, setImageSrc] = useState(src || fallbackImage);

  return (
    <Avatar className="size-14">
      <AvatarImage
        src={imageSrc}
        alt={name}
        onLoadingStatusChange={(status) => {
          if (status === "error" && imageSrc !== fallbackImage) {
            setImageSrc(fallbackImage);
          }
        }}
      />
      <AvatarFallback className="text-lg font-semibold">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
};
