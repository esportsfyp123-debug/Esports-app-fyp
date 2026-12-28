import type { ReactNode } from "react";
import { Page, Field, Button } from "./ui";
const titles = {
  login: "Welcome back",
  register: "Create your account",
  forgot: "Reset password",
  verify: "Check your inbox",
};
const hints = {
  login: "Sign in to your player dashboard.",
  register:
    "Step 1 of 3  ·  Confirm your email, verify your phone, then build your player profile.",
  forgot: "Enter your account email to request a reset link.",
  verify: "Open the verification link on your phone, then sign in here.",
};
type Mode = keyof typeof titles;
export function AccountForm({
  extra,
  mode,
  intro,
  name,
  address,
  password,
  setName,
  setEmail,
  setPassword,
  feedback,
  busy,
  submit,
  change,
}: {
  extra?: ReactNode;
  mode: Mode;
  intro: string;
  name: string;
  address: string;
  password: string;
  setName: (v: string) => void;
  setEmail: (v: string) => void;
  setPassword: (v: string) => void;
  feedback: ReactNode;
  busy: boolean;
  submit: () => void;
  change: (m: Mode) => void;
}) {
  return (
    <Page title={titles[mode]} hint={intro || hints[mode]}>
      {mode === "register" && (
        <Field
          label="Full name"
          value={name}
          maxLength={60}
          autoCapitalize="words"
          onChangeText={setName}
        />
      )}
      <Field
        label="Email"
        value={address}
        keyboardType="email-address"
        autoComplete="email"
        onChangeText={setEmail}
      />
      {(mode === "register" || mode === "login") && (
        <Field
          label={mode === "register" ? "Password (8+ characters)" : "Password"}
          value={password}
          secureTextEntry
          onChangeText={setPassword}
        />
      )}
      {feedback}
      <Button
        label={
          {
            login: "Sign in",
            register: "Create account",
            forgot: "Send reset link",
            verify: "Resend verification email",
          }[mode]
        }
        disabled={busy}
        onPress={submit}
      />
      {extra}
      {mode === "login" ? (
        <>
          <Button
            quiet
            label="Create a player account"
            disabled={busy}
            onPress={() => change("register")}
          />
          <Button
            quiet
            label="Forgot password?"
            disabled={busy}
            onPress={() => change("forgot")}
          />
          <Button
            quiet
            label="Resend verification email"
            disabled={busy}
            onPress={() => change("verify")}
          />
        </>
      ) : (
        <Button
          quiet
          label="Back to sign in"
          disabled={busy}
          onPress={() => change("login")}
        />
      )}
    </Page>
  );
}
