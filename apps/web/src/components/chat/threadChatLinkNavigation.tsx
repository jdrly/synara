// FILE: threadChatLinkNavigation.tsx
// Purpose: Scopes normal HTTP link clicks in active thread transcripts to the in-app browser.
// Layer: Chat presentation context

import { createContext, useContext, type ReactNode } from "react";

export type OpenThreadChatLink = (url: string) => void;

const ThreadChatLinkNavigationContext = createContext<OpenThreadChatLink | null>(null);

export function ThreadChatLinkNavigationProvider(props: {
  onOpenBrowserUrl: OpenThreadChatLink;
  children: ReactNode;
}) {
  return (
    <ThreadChatLinkNavigationContext.Provider value={props.onOpenBrowserUrl}>
      {props.children}
    </ThreadChatLinkNavigationContext.Provider>
  );
}

export function useThreadChatLinkNavigation(): OpenThreadChatLink | null {
  return useContext(ThreadChatLinkNavigationContext);
}
