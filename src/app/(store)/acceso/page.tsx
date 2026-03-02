import { AccessForm } from "@/components/auth/access-form";
import { sanitizeNextPath } from "@/lib/auth/server";

type AccessPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function AccessPage({ searchParams }: AccessPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next) ?? "/cuenta";

  return <AccessForm nextPath={nextPath} />;
}
