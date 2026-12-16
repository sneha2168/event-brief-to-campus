import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { campusActions } from "@/lib/campus-store";

function AuthShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-xl border-2 border-ink bg-card p-6 shadow-poster sm:p-8">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="mt-2 text-muted-foreground">{intro}</p>
        {children}
      </div>
    </div>
  );
}

function Field({ label, id, ...props }: { label: string; id: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} required {...props} />
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "");
    if (value("password") !== value("confirm")) {
      setError("The two passwords don't match.");
      return;
    }
    const result = campusActions.signUp({
      name: value("name"),
      email: value("email"),
      studentId: value("studentId"),
      department: value("department"),
      password: value("password"),
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success("Welcome! Your student account is ready.");
    void navigate({ to: "/dashboard" });
  };

  return (
    <AuthShell title="Student sign up" intro="Create an account to register for events and track them.">
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <Field label="Full name" id="name" autoComplete="name" />
        <Field label="College email" id="email" type="email" autoComplete="email" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Student ID" id="studentId" />
          <Field label="Department" id="department" />
        </div>
        <Field label="Password" id="password" type="password" autoComplete="new-password" />
        <Field label="Confirm password" id="confirm" type="password" autoComplete="new-password" />
        {error && (
          <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" size="lg">
          Create account
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

const demoAccounts = [
  { label: "Demo student", email: "student@campus.edu", password: "student123" },
  { label: "Demo admin", email: "admin@campus.edu", password: "admin123" },
];

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const signIn = (mail: string, pass: string) => {
    const result = campusActions.signIn(mail, pass);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const user = campusActions.currentUser();
    toast.success(`Signed in as ${user?.name ?? mail}.`);
    void navigate({ to: user?.role === "admin" ? "/admin" : "/dashboard" });
  };

  return (
    <AuthShell title="Sign in" intro="Students and administrators sign in here.">
      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          signIn(email, password);
        }}
      >
        <Field label="Email" id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && (
          <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" size="lg">
          Sign in
        </Button>
      </form>
      <div className="mt-6 rounded-lg bg-secondary p-4">
        <p className="text-sm font-semibold">Try a demo account</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {demoAccounts.map((account) => (
            <Button key={account.email} variant="outline" onClick={() => signIn(account.email, account.password)}>
              {account.label}
            </Button>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          student@campus.edu / student123 · admin@campus.edu / admin123
        </p>
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        New student?{" "}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
