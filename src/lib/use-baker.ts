"use client";

import { useSyncExternalStore } from "react";
import { getServerState, getState, subscribe } from "./store";

export function useBaker() {
  return useSyncExternalStore(subscribe, getState, getServerState);
}
