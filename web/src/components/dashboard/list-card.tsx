import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Item {
  id: string;
  title: string;
  description?: string;
  meta?: string;
}

interface ListCardProps {
  title: string;
  items: Item[];
  emptyLabel: string;
}

export function ListCard({ title, items, emptyLabel }: ListCardProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 && <p className="text-sm text-muted-foreground">{emptyLabel}</p>}
        {items.map((item) => (
          <div key={item.id} className="rounded-md border p-3">
            <p className="text-sm font-semibold">{item.title}</p>
            {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
            {item.meta && <p className="text-xs text-slate-500">{item.meta}</p>}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
