"use client";

import { ReactNode, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

interface ModalPortalProps {
  children: ReactNode;
}

const emptySubscribe = () => () => {};

/**
 * Renders modal overlays into `document.body` so backdrop blur and dimming
 * cover the full viewport above fixed navigation such as the Sidebar.
 */
export function ModalPortal({ children }: ModalPortalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return null;
  }

  return createPortal(children, document.body);
}
