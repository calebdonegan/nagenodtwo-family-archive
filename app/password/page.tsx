import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type PasswordPageProps = {
  searchParams: Promise<{
    error?: string;
    next?: string;
  }>;
};

export const metadata = {
  title: "Private Archive",
};

async function unlockArchive(formData: FormData) {
  "use server";

  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/");
  const expectedPassword = process.env.SITE_PASSWORD || "nagenodtwo";

  if (password !== expectedPassword) {
    redirect(`/password?error=1&next=${encodeURIComponent(next)}`);
  }

  const cookieStore = await cookies();
  cookieStore.set("family_archive_auth", expectedPassword, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  redirect(next.startsWith("/") ? next : "/");
}

export default async function PasswordPage({ searchParams }: PasswordPageProps) {
  const params = await searchParams;

  return (
    <div className="password-page">
      <section className="password-box" aria-labelledby="password-title">
        <p className="eyebrow">Private archive</p>
        <h1 id="password-title">Enter password</h1>
        <form action={unlockArchive}>
          <input type="hidden" name="next" value={params.next || "/"} />
          <label>
            Password
            <input
              autoComplete="current-password"
              autoFocus
              name="password"
              required
              type="password"
            />
          </label>
          {params.error ? (
            <p className="error">That password did not work.</p>
          ) : null}
          <button type="submit">Unlock</button>
        </form>
      </section>
    </div>
  );
}
