import { Component, useEffect, useState, type ReactNode } from "react";

class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  override state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  override componentDidCatch() {
    this.props.fail();
  }
  override render() {
    return this.state.broken ? null : this.props.children;
  }
}

export function CameraGuard({
  children,
  id,
  rear,
  fail,
  failed,
}: {
  children: ReactNode;
  id: string;
  rear: boolean;
  fail: () => void;
  failed: boolean;
}) {
  const [ready, mark] = useState(false);
  const [supported, enable] = useState(false);
  useEffect(() => {
    const test = document.createElement("canvas").getContext("webgl2");
    if (!test) {
      fail();
      return;
    }
    test.getExtension("WEBGL_lose_context")?.loseContext();
    enable(true);
    const first = () => mark(true);
    window.addEventListener("camera-painted", first);
    return () => window.removeEventListener("camera-painted", first);
  }, [fail]);
  return (
    <div className="absolute inset-0">
      {(!ready || failed) && (
        <img
          className="camera-preview"
          data-hero={id === "hero"}
          src={"/previews/" + id + (rear ? "-rear" : "") + ".webp"}
          alt={id + " camera " + (rear ? "back" : "front")}
        />
      )}
      {supported && !failed && <Boundary fail={fail}>{children}</Boundary>}
    </div>
  );
}
