import { ButtonLink } from "@/components/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-full max-w-lg flex-col justify-center px-5 py-20">
      <p className="text-sm font-medium tracking-[0.16em] text-copper uppercase">404</p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight">That page is not on the map.</h1>
      <p className="mt-3 text-muted">The link may be old, or the application may belong to another account.</p>
      <div className="mt-6">
        <ButtonLink href="/">Back home</ButtonLink>
      </div>
    </main>
  );
}
