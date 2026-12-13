"use client";

import { Component, type ReactNode } from "react";

/** Renders nothing if WebGL is unavailable, so the page still works without the 3D layer. */
export default class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
