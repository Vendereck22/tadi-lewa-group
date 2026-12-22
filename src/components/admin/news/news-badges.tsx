import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { newsCategoryLabels, newsStatusLabels, type AdminNews } from "@/lib/admin/news";
import { cn } from "@/lib/utils";

export function NewsStatusBadge({ status }: { status: AdminNews["status"] }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5",
        status === "publie" ? "border-success/30 text-success" : "text-muted-foreground",
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", status === "publie" ? "bg-success" : "bg-muted-foreground")}
      />
      {newsStatusLabels[status]}
    </Badge>
  );
}

export function NewsCategoryBadge({ category }: { category: AdminNews["category"] }) {
  return <Badge variant="secondary">{newsCategoryLabels[category]}</Badge>;
}

export function NewsFeaturedBadge() {
  return (
    <Badge className="gap-1 bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-300">
      <Star aria-hidden="true" className="fill-current" />À la une
    </Badge>
  );
}
