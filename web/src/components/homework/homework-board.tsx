import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { HomeworkBoardEntry } from "@/lib/queries";

interface Props {
  entries: HomeworkBoardEntry[];
}

export function HomeworkBoard({ entries }: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {entries.map((entry) => (
        <Card key={entry.id} className="border-l-4 border-l-primary/60">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>
                {entry.student?.name ?? entry.studentId} · {entry.weekId}
              </span>
              <Badge variant={entry.completionRate >= 80 ? "secondary" : "outline"}>
                {entry.completionRate}%
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {entry.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-md bg-muted/60 px-3 py-2">
                <span>
                  {item.date} · {item.type}
                </span>
                <span className="text-muted-foreground">{item.description}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
