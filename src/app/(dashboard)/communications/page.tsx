import { Suspense } from "react";
import { getSmsHistory, sendManualSms, sendBulkSms } from "@/actions/communications";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

async function SmsHistory() {
  const { messages, broadcasts } = await getSmsHistory();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h3 className="mb-3 font-medium">Recent Messages</h3>
        <div className="max-h-80 space-y-2 overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">No messages sent yet</p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="rounded-lg border p-3 text-sm">
                <p className="font-medium">{m.phone}</p>
                <p className="mt-1 text-muted-foreground line-clamp-2">{m.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">{m.status}</p>
              </div>
            ))
          )}
        </div>
      </div>
      <div>
        <h3 className="mb-3 font-medium">Broadcasts</h3>
        <div className="max-h-80 space-y-2 overflow-y-auto">
          {broadcasts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No broadcasts yet</p>
          ) : (
            broadcasts.map((b) => (
              <div key={b.id} className="rounded-lg border p-3 text-sm">
                <p className="line-clamp-2">{b.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Sent: {b.successCount} · Failed: {b.failCount}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function CommunicationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Communications</h1>
        <p className="text-muted-foreground">SMS notifications, reminders, and bulk messaging</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Send SMS</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={sendManualSms as unknown as (fd: FormData) => Promise<void>} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Phone</label>
                <Input name="phone" placeholder="0712345678" required />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Message</label>
                <textarea
                  name="message"
                  required
                  rows={4}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  placeholder="Fee reminder message..."
                />
              </div>
              <Button type="submit">Send SMS</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bulk SMS to All Parents</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={sendBulkSms as unknown as (fd: FormData) => Promise<void>} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Message</label>
                <textarea
                  name="message"
                  required
                  rows={4}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  placeholder="School announcement..."
                />
              </div>
              <Button type="submit" variant="outline">
                Broadcast to All Guardians
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Message History</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="h-48 animate-pulse rounded bg-muted" />}>
            <SmsHistory />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
