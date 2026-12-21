import { useState } from "react";
import { Page, Field, Button, check, useTask } from "./ui";
import type { Auth } from "./client";

import { AccountForm } from "./AccountForm";
type Mode = "login" | "register" | "forgot" | "verify";
const callbackURL = "esportsfyp://";
export function Account({
  auth,
  initialNotice = "",
}: {
  auth: Auth;
  initialNotice?: string;
}) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState(""),
    [address, setEmail] = useState(""),
    [password, setPassword] = useState("");
  const email = address.trim().toLowerCase();
  const { run, busy, feedback, setNotice } = useTask();
  const [intro, setIntro] = useState(initialNotice);
  function change(next: typeof mode) {
    setMode(next);
    setPassword("");
    setNotice("");
    setIntro("");
  }
  async function submit() {
    if (!/^\S+@\S+\.\S+$/.test(email))
      throw Error("Enter a valid email address.");
    if (mode === "register") {
      if (!name.trim() || password.length < 8)
        throw Error("Enter your name and at least 8 password characters.");
      check(
        await auth.signUp.email({
          email,
          password,
          name: name.trim(),
          callbackURL,
        }),
      );
      change("verify");
    } else if (mode === "forgot") {
      check(
        await auth.requestPasswordReset({
          email,
          redirectTo: "esportsfyp://reset-password",
        }),
      );
      setNotice("If your account exists, check your inbox for a reset link.");
    } else if (mode === "verify") {
      check(await auth.sendVerificationEmail({ email, callbackURL }));
      setNotice("Check your inbox for a new link.");
    } else {
      const result = await auth.signIn.email({ email, password, callbackURL });
      if (result.error?.code === "EMAIL_NOT_VERIFIED") {
        change("verify");
        return;
      }
      check(result);
    }
  }
  return (
    <AccountForm
      mode={mode}
      intro={intro}
      name={name}
      address={address}
      password={password}
      setName={setName}
      setEmail={setEmail}
      setPassword={setPassword}
      feedback={feedback}
      busy={busy}
      submit={() => run(submit)}
      change={change}
    />
  );
}

export function Password({
  auth,
  token,
  back,
}: {
  auth: Auth;
  token?: string;
  back: () => void;
}) {
  const [old, setOld] = useState(""),
    [next, setNext] = useState(""),
    [confirm, setConfirm] = useState("");
  const { run, busy, feedback } = useTask();
  return (
    <Page
      title={token ? "Reset password" : "Change password"}
      hint="Choose a new password of at least eight characters."
    >
      {!token && (
        <Field
          label="Current password"
          secureTextEntry
          value={old}
          onChangeText={setOld}
        />
      )}
      <Field
        label="New password"
        secureTextEntry
        value={next}
        onChangeText={setNext}
      />
      <Field
        label="Confirm new password"
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
      />
      {feedback}
      <Button
        label="Save password"
        disabled={busy}
        onPress={() =>
          run(async () => {
            if (next.length < 8 || next !== confirm)
              throw Error(
                "Enter matching passwords of at least eight characters.",
              );
            if (token)
              check(await auth.resetPassword({ token, newPassword: next }));
            else
              check(
                await auth.changePassword({
                  currentPassword: old,
                  newPassword: next,
                  revokeOtherSessions: true,
                }),
              );
            back();
          })
        }
      />
      <Button quiet label="Cancel" onPress={back} />
    </Page>
  );
}
