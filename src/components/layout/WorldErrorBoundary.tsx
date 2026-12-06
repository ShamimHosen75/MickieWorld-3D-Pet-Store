import { Component, type ReactNode } from 'react';

/** Any renderer/runtime error inside the 3D world falls back to Simpler View — the shop keeps working. */
export class WorldErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error('[MickieWorld] 3D world failed, switching to Simpler View', error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
