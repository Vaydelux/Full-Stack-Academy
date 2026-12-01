// Emit bounded metrics and a request-scoped safe diagnostic, never raw error details.
const prisma = new PrismaClient({ adapter });
async function runObserved<T>(correlationId: string, operation: () => Promise<T>): Promise<T> {
  if (!/^[a-f0-9]{32}$/.test(correlationId)) throw new Error("Invalid correlation ID");
  try {
    return await operation();
  } catch {
    metrics.increment("database.error.count");
    trace.record({ operation: "database", outcome: "error", correlationId });
    throw new Error("Database operation failed");
  }
}
