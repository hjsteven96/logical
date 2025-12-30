import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface KpiCardProps {
  title: string;
  value: string;
  subLabel?: string;
  trend?: {
    label: string;
    value: string;
    positive?: boolean;
  };
}

export function KpiCard({ title, value, subLabel, trend }: KpiCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold tracking-tight">{value}</p>
        {subLabel && <p className="text-sm text-muted-foreground">{subLabel}</p>}
        {trend && (
          <p className={`mt-2 text-sm ${trend.positive === false ? "text-red-500" : "text-emerald-600"}`}>
            {trend.label} {trend.value}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
