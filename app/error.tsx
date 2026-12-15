"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="gate">
      <p className="eyebrow">Financial modeling</p>
      <h1>Winter break</h1>
      <p>Something got stuck. Your saved checks are still there.</p>
      <button className="primary" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
