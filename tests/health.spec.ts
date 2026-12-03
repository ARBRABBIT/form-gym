import { test, expect } from "@playwright/test";

// Backend validation remains relevant after retiring the manual check-in UI.
test("scale and reminder endpoints retain configuration and request protections", async ({request,baseURL}) => {
  const scale = await request.post("/api/health/scale", {
    headers: { Origin: baseURL! },
  });
  expect(scale.status()).toBe(503);
  const push = await request.post("/api/reminders", {
    headers: { Origin: baseURL! },
    data: {
      time: "07:30",
      timezone: "Asia/Kolkata",
      tone: "friendly",
      subscription: { endpoint: "http://127.0.0.1/private" },
    },
  });
  expect(push.status()).toBe(400);
  const run = await request.post("/api/reminders/run");
  expect(run.status()).toBe(401);
});
