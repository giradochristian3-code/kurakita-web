export type HealthResponsePayload =
  | { status: "ok"; database: "connected" }
  | { status: "error"; database: "unavailable" };

export interface HealthResult {
  httpStatus: 200 | 503;
  body: HealthResponsePayload;
}

export async function evaluateHealth(
  pingFn: () => Promise<void>
): Promise<HealthResult> {
  try {
    await pingFn();
    return {
      httpStatus: 200,
      body: { status: "ok", database: "connected" },
    };
  } catch {
    return {
      httpStatus: 503,
      body: { status: "error", database: "unavailable" },
    };
  }
}
