"use client";

import { Mail, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { LinkedinIcon } from "@/components/shared/brand-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { TeamMember } from "@/lib/data/team";
import { cn } from "@/lib/utils";

function MemberPhoto({ member, sizes, className }: { member: TeamMember; sizes: string; className: string }) {
  const t = useTranslations("about.founder");

  return (
    <div className={cn("relative flex w-full items-center justify-center bg-accent", className)}>
      {member.photo ? (
        <Image
          src={member.photo}
          alt={t("portrait", { name: member.name })}
          fill
          sizes={sizes}
          className="object-cover object-top"
        />
      ) : (
        <UserRound aria-hidden="true" className="size-12 text-chart-4" strokeWidth={1.5} />
      )}
    </div>
  );
}

function MemberLinks({ member }: { member: TeamMember }) {
  const t = useTranslations("about.members");
  const tc = useTranslations("common");
  const links = [
    ...(member.linkedin
      ? [{ label: "LinkedIn", href: member.linkedin, icon: <LinkedinIcon />, external: true }]
      : []),
    ...(member.email ? [{ label: "Email", href: `mailto:${member.email}`, icon: <Mail />, external: false }] : []),
  ];

  return (
    <ul className="flex gap-2">
      {links.map((link) => (
        <li key={link.label}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button asChild variant="outline" size="icon" className="size-11 text-primary">
                <a
                  href={link.href}
                  {...(link.external && { target: "_blank", rel: "noopener noreferrer" })}
                  aria-label={`${t("linkLabel", { network: link.label, name: member.name })}${link.external ? ` ${tc("newTab")}` : ""}`}
                >
                  {link.icon}
                </a>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{link.label}</TooltipContent>
          </Tooltip>
        </li>
      ))}
    </ul>
  );
}

export function MemberCard({ member }: { member: TeamMember }) {
  const t = useTranslations("about.members");
  const tc = useTranslations("common");
  const pole = useTranslations("team.poles")(member.pole);
  const { name, role, bio } = member;

  return (
    <Dialog>
      <Card className="h-full gap-0 overflow-hidden rounded-none py-0 shadow-none">
        <MemberPhoto member={member} sizes="(min-width: 1024px) 290px, (min-width: 640px) 50vw, 100vw" className="aspect-[4/4.2]" />

        <div className="flex flex-1 flex-col p-6">
          <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs font-semibold">
            {pole}
          </Badge>
          <h3 className="mt-3 text-lg font-bold">{name}</h3>
          <p className="mt-1 text-sm font-semibold text-brand">{role}</p>
          {bio && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{bio}</p>}

          <div className="mt-auto flex items-center justify-between gap-3 pt-5">
            <MemberLinks member={member} />
            <DialogTrigger asChild>
              <Button variant="link" className="h-auto p-0 font-semibold text-brand">
                {t("viewProfile")}
              </Button>
            </DialogTrigger>
          </div>
        </div>
      </Card>

      <DialogContent closeLabel={tc("close")} className="overflow-hidden rounded-none p-0 sm:max-w-md">
        <MemberPhoto member={member} sizes="(min-width: 640px) 448px, 100vw" className="aspect-[16/10]" />
        <div className="px-6 pb-6">
          <DialogHeader className="text-left">
            <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs font-semibold">
              {pole}
            </Badge>
            <DialogTitle className="mt-1 font-heading text-xl font-bold">{name}</DialogTitle>
            <DialogDescription className="font-semibold text-brand">{role}</DialogDescription>
          </DialogHeader>
          {bio && <p className="mt-4 whitespace-pre-line text-muted-foreground">{bio}</p>}
          <div className="mt-6">
            <MemberLinks member={member} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
