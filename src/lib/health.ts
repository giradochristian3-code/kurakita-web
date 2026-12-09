export type HealthResponsePayload =
  | {
      status: "ok";
      health: "healthy";
      database: "connected";
      timestamp: string;
    }
  | {
      status: "error";
      health: "unhealthy";
      database: "unavailable";
      timestamp: string;
    };

export interface HealthResult {
  httpStatus: 200 | 503;
  body: HealthResponsePayload;
}

export async function evaluateHealth(
  pingFn: () => Promise<void>,
  now: Date = new Date()
): Promise<HealthResult> {
  const timestamp = now.toISOString();
  try {
    await pingFn();
    return {
      httpStatus: 200,
      body: {
        status: "ok",
        health: "healthy",
        database: "connected",
        timestamp,
      },
    };
  } catch {
    return {
      httpStatus: 503,
      body: {
        status: "error",
        health: "unhealthy",
        database: "unavailable",
        timestamp,
      },
    };
  }
}
