import assert from "node:assert/strict";
import test from "node:test";
import {
  CONTACT_EMAIL,
  CONTACT_ENDPOINT,
  buildMailtoHref,
  buildSubmissionBody,
  sendFeedbackEmail,
} from "./send-feedback.ts";

test("configured target email and FormSubmit AJAX endpoint match azatspektr88@gmail.com", () => {
  assert.equal(CONTACT_EMAIL, "azatspektr88@gmail.com");
  assert.equal(CONTACT_ENDPOINT, "https://formsubmit.co/ajax/azatspektr88@gmail.com");
});

test("buildSubmissionBody sets _replyto when contact is an email and skips when telegram handle", () => {
  const emailBody = buildSubmissionBody({
    name: "Azat",
    contact: "user@example.com",
    topicLabel: "New tool",
    tool: "Font Previewer",
    message: "Add OTF export support",
    locale: "ru",
  });
  assert.equal(emailBody._replyto, "user@example.com");
  assert.equal(emailBody._template, "table");
  assert.equal(emailBody._captcha, "false");
  assert.equal(emailBody._subject, "[Toolboxi.uz] New tool — Font Previewer");

  const tgBody = buildSubmissionBody({
    contact: "@azat_dev",
    topicLabel: "Bug",
    message: "Found a layout glitch",
  });
  assert.equal(tgBody._replyto, undefined);
  assert.equal(tgBody.contact, "@azat_dev");
});

test("sendFeedbackEmail swallows honeypot bots without calling network", async () => {
  let called = false;
  const mockFetch = (async () => {
    called = true;
    return new Response(JSON.stringify({ success: "true" }));
  }) as unknown as typeof fetch;

  const res = await sendFeedbackEmail(
    {
      topicLabel: "Spam",
      message: "Buy cheap links",
      honeypot: "http://spam.example",
    },
    mockFetch,
  );
  assert.equal(res.ok, true);
  assert.equal(called, false);
});

test("sendFeedbackEmail handles success and HTTP failure cleanly", async () => {
  const okFetch = (async () =>
    new Response(JSON.stringify({ success: "true", message: "Sent" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    })) as unknown as typeof fetch;

  const okRes = await sendFeedbackEmail(
    {
      name: "Test",
      contact: "test@example.com",
      topicLabel: "Feedback",
      message: "Everything works great!",
    },
    okFetch,
  );
  assert.deepEqual(okRes, { ok: true });

  const failFetch = (async () => new Response("Error", { status: 502 })) as unknown as typeof fetch;
  const failRes = await sendFeedbackEmail(
    {
      topicLabel: "Feedback",
      message: "Testing error",
    },
    failFetch,
  );
  assert.equal(failRes.ok, false);
  assert.equal(failRes.error, "HTTP 502");
});

test("buildMailtoHref encodes azatspektr88@gmail.com fallback cleanly", () => {
  const href = buildMailtoHref({
    name: "Azat",
    contact: "test@example.com",
    topicLabel: "Idea",
    message: "Add dark mode badge",
  });
  assert.ok(href.startsWith("mailto:azatspektr88@gmail.com?subject="));
  assert.ok(href.includes("Add%20dark%20mode%20badge"));
});
