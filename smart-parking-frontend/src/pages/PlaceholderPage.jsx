import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PlaceholderPage({ title, description }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Coming in the next step</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          This page shell is ready. Feature implementation will connect to the
          Spring Boot APIs.
        </CardContent>
      </Card>
    </div>
  );
}
