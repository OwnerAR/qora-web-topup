import { Gamepad2Icon } from "lucide-react";

import { LoginForm } from "./login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <div className="bg-muted/30 flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="bg-primary text-primary-foreground mx-auto mb-2 flex size-10 items-center justify-center rounded-lg">
            <Gamepad2Icon className="size-5" />
          </div>
          <CardTitle>Top-up Admin</CardTitle>
          <CardDescription>Masuk dengan akun admin. Sesi JWT disimpan di cookie httpOnly.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4 rounded-md border bg-muted/50 px-3 py-2 text-xs">
            Demo: <code>admin@example.com</code> / <code>changeme</code>
          </p>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
}