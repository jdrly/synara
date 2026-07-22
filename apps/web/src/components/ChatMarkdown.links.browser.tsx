// FILE: ChatMarkdown.links.browser.tsx
// Purpose: Verifies thread-chat HTTP links route normally in-app and externally with Command.
// Layer: Browser UI test

import "../index.css";

import type { NativeApi } from "@synara/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";

import ChatMarkdown from "./ChatMarkdown";
import { ThreadChatLinkNavigationProvider } from "./chat/threadChatLinkNavigation";

const originalNativeApi = window.nativeApi;

function installExternalOpenSpy() {
  const openExternal = vi.fn(async () => {});
  window.nativeApi = { shell: { openExternal } } as unknown as NativeApi;
  return openExternal;
}

function click(element: Element, options: MouseEventInit = {}) {
  element.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...options }),
  );
}

describe("ChatMarkdown thread link navigation", () => {
  afterEach(() => {
    if (originalNativeApi) {
      window.nativeApi = originalNativeApi;
    } else {
      delete window.nativeApi;
    }
    document.body.innerHTML = "";
  });

  it("opens an ordinary assistant link in Synara's browser", async () => {
    const openExternal = installExternalOpenSpy();
    const openInApp = vi.fn();
    const screen = await render(
      <ThreadChatLinkNavigationProvider onOpenBrowserUrl={openInApp}>
        <ChatMarkdown
          text="Read [the docs](https://example.com/docs)."
          cwd={undefined}
          isStreaming={false}
        />
      </ThreadChatLinkNavigationProvider>,
    );

    try {
      const link = document.querySelector('a[href="https://example.com/docs"]');
      expect(link).not.toBeNull();
      click(link!);

      expect(openInApp).toHaveBeenCalledWith("https://example.com/docs");
      expect(openExternal).not.toHaveBeenCalled();
    } finally {
      await screen.unmount();
    }
  });

  it("opens a Command-clicked assistant link externally", async () => {
    const openExternal = installExternalOpenSpy();
    const openInApp = vi.fn();
    const screen = await render(
      <ThreadChatLinkNavigationProvider onOpenBrowserUrl={openInApp}>
        <ChatMarkdown
          text="Read [the docs](https://example.com/docs)."
          cwd={undefined}
          isStreaming={false}
        />
      </ThreadChatLinkNavigationProvider>,
    );

    try {
      const link = document.querySelector('a[href="https://example.com/docs"]');
      expect(link).not.toBeNull();
      click(link!, { metaKey: true });

      expect(openExternal).toHaveBeenCalledWith("https://example.com/docs");
      expect(openInApp).not.toHaveBeenCalled();
    } finally {
      await screen.unmount();
    }
  });

  it("routes a pasted user-link chip through the same in-app behavior", async () => {
    const openExternal = installExternalOpenSpy();
    const openInApp = vi.fn();
    const screen = await render(
      <ThreadChatLinkNavigationProvider onOpenBrowserUrl={openInApp}>
        <ChatMarkdown
          text="https://example.com/docs"
          cwd={undefined}
          isStreaming={false}
          variant="user"
        />
      </ThreadChatLinkNavigationProvider>,
    );

    try {
      const link = document.querySelector('button[title="https://example.com/docs"]');
      expect(link).not.toBeNull();
      click(link!);

      expect(openInApp).toHaveBeenCalledWith("https://example.com/docs");
      expect(openExternal).not.toHaveBeenCalled();
    } finally {
      await screen.unmount();
    }
  });
});
