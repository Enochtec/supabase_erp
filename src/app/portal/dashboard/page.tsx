import { redirect } from "next/navigation";
import { getPortalDashboard, portalLogout } from "@/actions/portal";
import { formatKES } from "@/lib/money";

function StatusBadge({ status }: { status: string }) {
  const colours: Record<string, string> = {
    cleared: "bg-green-100 text-green-700",
    active: "bg-amber-100 text-amber-700",
    overdue: "bg-red-100 text-red-700",
    waived: "bg-gray-100 text-gray-600",
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${colours[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

export default async function PortalDashboardPage() {
  const data = await getPortalDashboard();
  if (!data) redirect("/portal");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome, {data.guardian.name}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Fee account overview</p>
        </div>
        <form action={async () => { "use server"; await portalLogout(); redirect("/portal"); }}>
          <button
            type="submit"
            className="text-sm text-red-600 hover:underline"
          >
            Sign out
          </button>
        </form>
      </div>

      {data.students.length === 0 ? (
        <div className="rounded-xl bg-white shadow-md p-8 text-center text-gray-500 dark:bg-gray-800">
          No students linked to this account. Contact the school office.
        </div>
      ) : (
        data.students.map((student) => (
          <div key={student.id} className="rounded-xl bg-white shadow-md overflow-hidden dark:bg-gray-800">
            <div className="bg-blue-700 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg">{student.name}</h2>
                <p className="text-blue-200 text-sm">
                  {student.admissionNo} · {student.class} · {student.relationship}
                </p>
              </div>
              {student.account && <StatusBadge status={student.account.status} />}
            </div>

            <div className="px-6 py-4">
              {student.account ? (
                <>
                  <div className="grid grid-cols-3 gap-4 text-center mb-4">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Expected</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatKES(student.account.expected)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Paid</p>
                      <p className="text-lg font-bold text-green-600">{formatKES(student.account.paid)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Balance</p>
                      <p className={`text-lg font-bold ${student.account.balance === 0 ? "text-green-600" : "text-amber-600"}`}>
                        {student.account.balance === 0 ? "Cleared" : formatKES(student.account.balance)}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mb-4">Term: {student.account.term}</p>
                </>
              ) : (
                <p className="text-sm text-gray-500 py-2">No fee account for current term.</p>
              )}

              {student.recentPayments.length > 0 && (
                <>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Recent Payments</h3>
                  <div className="space-y-2">
                    {student.recentPayments.map((p) => (
                      <div key={p.id} className="flex items-center justify-between text-sm border-b border-gray-100 dark:border-gray-700 pb-2 last:border-0 last:pb-0">
                        <div>
                          <span className="font-medium text-gray-900 dark:text-white">{formatKES(p.amount)}</span>
                          <span className="text-gray-400 mx-2">·</span>
                          <span className="capitalize text-gray-500">{p.method}</span>
                        </div>
                        <div className="text-right">
                          {p.receiptNo && (
                            <p className="text-xs text-gray-400">{p.receiptNo}</p>
                          )}
                          <p className="text-xs text-gray-400">
                            {new Date(p.date).toLocaleDateString("en-KE")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        ))
      )}

      <p className="text-center text-xs text-gray-400">
        For corrections or queries, contact the school Finance Office.
      </p>
    </div>
  );
}
