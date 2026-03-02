import { AccessForm } from "@/components/auth/access-form";
import { sanitizeNextPath } from "@/lib/auth/server";

type LoginPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next) ?? "/cuenta";

  return <AccessForm nextPath={nextPath} />;
}
