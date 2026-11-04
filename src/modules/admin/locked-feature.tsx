import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useUpgrade } from "@/contexts/upgrade-context";

export function LockedFeature({ feature, title, description }: {
  feature: string;
  title: string;
  description: string;
}) {
  const { openUpgrade } = useUpgrade();
  return (
    <Card className="mx-auto max-w-md text-center">
      <CardHeader>
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Lock className="h-5 w-5 text-muted-foreground" />
        </div>
        <CardTitle className="mt-2">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={() => openUpgrade({ feature })}>View upgrade options</Button>
      </CardContent>
    </Card>
  );
}
