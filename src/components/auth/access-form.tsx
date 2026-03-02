"use client";

import { Lock, LoaderCircle, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type AccessFormProps = {
  nextPath?: string;
};

export function AccessForm({ nextPath = "/cuenta" }: AccessFormProps) {
  const router = useRouter();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  const [loadingAction, setLoadingAction] = useState<"login" | "register" | null>(
    null,
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");

  const loginDisabled = !loginEmail || !loginPassword || loadingAction !== null;
  const registerDisabled =
    !registerName || !registerEmail || !registerPassword || loadingAction !== null;

  const onLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (!supabase) {
      setFeedback(
        "Configura NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY (o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).",
      );
      return;
    }

    setLoadingAction("login");
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    setLoadingAction(null);

    if (error) {
      setFeedback(error.message);
      return;
    }

    const response = await fetch("/api/auth/post-login-redirect", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nextPath }),
      cache: "no-store",
    });

    const payload = (await response.json().catch(() => null)) as
      | { redirectTo?: string }
      | null;

    const redirectTo = payload?.redirectTo ?? "/cuenta";

    router.replace(redirectTo);
    router.refresh();
  };

  const onRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (!supabase) {
      setFeedback(
        "Configura NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY (o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).",
      );
      return;
    }

    setLoadingAction("register");
    const { error } = await supabase.auth.signUp({
      email: registerEmail.trim(),
      password: registerPassword,
      options: {
        data: {
          full_name: registerName.trim(),
        },
      },
    });
    setLoadingAction(null);

    if (error) {
      setFeedback(error.message);
      return;
    }

    if (!error) {
      const response = await fetch("/api/auth/post-login-redirect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nextPath }),
        cache: "no-store",
      });

      const payload = (await response.json().catch(() => null)) as
        | { redirectTo?: string }
        | null;

      if (payload?.redirectTo && payload.redirectTo !== "/login") {
        router.replace(payload.redirectTo);
        router.refresh();
        return;
      }
    }

    setFeedback("Cuenta creada. Revisa tu correo para confirmar el acceso.");
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <Card className="rounded-3xl border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle>Acceso</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="login" className="flex-1">
                Iniciar sesion
              </TabsTrigger>
              <TabsTrigger value="register" className="flex-1">
                Registrarse
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-4">
              <form className="space-y-3" onSubmit={onLogin}>
                <Input
                  placeholder="Correo"
                  type="email"
                  value={loginEmail}
                  onChange={(event) => setLoginEmail(event.target.value)}
                />
                <Input
                  placeholder="Contrasena"
                  type="password"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                />
                <Button className="w-full rounded-xl" disabled={loginDisabled}>
                  {loadingAction === "login" ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <Lock className="size-4" />
                  )}
                  Entrar
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register" className="mt-4">
              <form className="space-y-3" onSubmit={onRegister}>
                <Input
                  placeholder="Nombre completo"
                  value={registerName}
                  onChange={(event) => setRegisterName(event.target.value)}
                />
                <Input
                  placeholder="Correo"
                  type="email"
                  value={registerEmail}
                  onChange={(event) => setRegisterEmail(event.target.value)}
                />
                <Input
                  placeholder="Contrasena"
                  type="password"
                  value={registerPassword}
                  onChange={(event) => setRegisterPassword(event.target.value)}
                />
                <Button className="w-full rounded-xl" disabled={registerDisabled}>
                  {loadingAction === "register" ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <UserPlus className="size-4" />
                  )}
                  Crear cuenta
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          {feedback ? (
            <p className="mt-3 text-sm text-muted-foreground">{feedback}</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
