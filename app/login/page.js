import LoginForm from "@/components/auth/LoginForm";

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const registered = params?.registered === "1";

  return <LoginForm registered={registered} />;
}
