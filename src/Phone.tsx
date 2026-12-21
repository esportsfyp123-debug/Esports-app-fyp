import { useState } from "react";
import type { Auth } from "./client";
import { Page, Field, Button, useTask, check } from "./ui";
export function Phone({ auth }: { auth: Auth }) {
  const [phone, setPhone] = useState("+92"),
    [code, setCode] = useState(""),
    [sent, setSent] = useState(false);
  const { run, busy, feedback, setNotice } = useTask();
  return (
    <Page
      title="Verify your phone"
      hint="Use an approved test number with country code. Your code expires in five minutes."
    >
      <Field
        label="Mobile number"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={(v) => {
          setPhone(v.trim());
          setSent(false);
          setCode("");
        }}
      />
      {sent && (
        <Field
          label="Six-digit code"
          value={code}
          maxLength={6}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          onChangeText={setCode}
        />
      )}
      {feedback}
      {sent && (
        <Button
          label="Verify code"
          disabled={busy || code.length !== 6}
          onPress={() =>
            run(async () => {
              check(
                await auth.phoneNumber.verify({
                  phoneNumber: phone,
                  code,
                  updatePhoneNumber: true,
                }),
              );
              check(
                await auth.getSession({ query: { disableCookieCache: true } }),
              );
            })
          }
        />
      )}
      <Button
        quiet={sent}
        label={sent ? "Resend code" : "Send code"}
        disabled={busy || !/^\+[1-9]\d{7,14}$/.test(phone)}
        onPress={() =>
          run(async () => {
            check(await auth.phoneNumber.sendOtp({ phoneNumber: phone }));
            setSent(true);
            setNotice("Check your text messages.");
          })
        }
      />
      <Button
        label="Sign out"
        quiet
        onPress={() => run(async () => check(await auth.signOut()))}
      />
    </Page>
  );
}
