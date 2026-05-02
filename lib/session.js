import { cookies } from "next/headers";

export function setSession(userData) {
  const sessionData = JSON.stringify({
    id: userData.id || userData._id?.toString(),
    name: userData.name,
    email: userData.email,
    role: userData.role,
  });

  cookies().set("medicrx_session", sessionData, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });
}

export function getSession() {
  const sessionCookie = cookies().get("medicrx_session");
  if (!sessionCookie || !sessionCookie.value) return null;

  try {
    const user = JSON.parse(sessionCookie.value);
    return { user };
  } catch (err) {
    return null;
  }
}

export function clearSession() {
  cookies().set("medicrx_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });
}
