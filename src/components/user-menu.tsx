import { signOutAction } from "@/app/actions/auth";
import { firstName } from "@/lib/format";
import { getCurrentUser } from "@/lib/current-user";

export async function UserMenu() {
  const user = await getCurrentUser();

  return (
    <div className="flex items-center gap-3">
      <p className="max-w-40 truncate text-sm text-muted">
        <span className="sr-only">Signed in as </span>
        {firstName(user.name)}
      </p>
      <form action={signOutAction}>
        <button
          type="submit"
          className="rounded-full px-3 py-1.5 text-sm text-ink transition hover:bg-wash focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spruce"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
