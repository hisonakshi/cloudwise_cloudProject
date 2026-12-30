"use client";

export default function PrintButton() {
  return <button onClick={() => window.print()}>Export PDF</button>;
}