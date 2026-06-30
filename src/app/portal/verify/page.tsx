import { redirect } from "next/navigation";
import { verifyPortalToken } from "@/actions/portal";

interface Props {
  searchParams: Promise<{ token?: string }>;
}

export default async function PortalVerifyPage({ searchParams }: Props) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <div className="rounded-xl bg-white shadow-md p-8 dark:bg-gray-800 text-center">
        <p className="text-red-600 font-medium">Invalid or missing token.</p>
        <a href="/portal" className="mt-4 inline-block text-sm text-blue-600 hover:underline">
          Request a new link
        </a>
      </div>
    );
  }

  const result = await verifyPortalToken(token);

  if (!result.success) {
    return (
      <div className="rounded-xl bg-white shadow-md p-8 dark:bg-gray-800 text-center space-y-4">
        <p className="text-red-600 font-medium">{result.error}</p>
        <a href="/portal" className="inline-block text-sm text-blue-600 hover:underline">
          Request a new link
        </a>
      </div>
    );
  }

  redirect("/portal/dashboard");
}
