import { expect, test } from "@playwright/test";
import { systemPrompt, teacherPrompt, type RequestHints } from "@/lib/ai/prompts";

const mockHints: RequestHints = {
  latitude: 0 as any,
  longitude: 0 as any,
  city: "Testville" as any,
  country: "Testland" as any,
};

test.describe("systemPrompt teacher mode integration", () => {
  test("appends teacherPrompt for non-reasoning model when enabled", () => {
    const out = systemPrompt(
      { selectedChatModel: "chat-model", requestHints: mockHints },
      true
    );
    expect(out).toContain(teacherPrompt.trim());
  });

  test("does not append teacherPrompt for non-reasoning model when disabled", () => {
    const out = systemPrompt({
      selectedChatModel: "chat-model",
      requestHints: mockHints,
    });
    expect(out).not.toContain(teacherPrompt.trim());
  });

  test("appends teacherPrompt for reasoning model when enabled", () => {
    const out = systemPrompt(
      { selectedChatModel: "chat-model-reasoning", requestHints: mockHints },
      true
    );
    expect(out).toContain(teacherPrompt.trim());
  });

  test("does not append teacherPrompt for reasoning model when disabled", () => {
    const out = systemPrompt({
      selectedChatModel: "chat-model-reasoning",
      requestHints: mockHints,
    });
    expect(out).not.toContain(teacherPrompt.trim());
  });
});
