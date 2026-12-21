import { useState } from "react";
import { useConvex, useQuery } from "convex/react";
import * as SecureStore from "expo-secure-store";
import {
  qa,
  gamesFor,
  isOwner,
  saveQa,
  uploadQa,
  type Preferences,
} from "./qa";
import { Dashboard } from "./Player";
import { Phone } from "./Phone";
import { Page, Button, check, useTask } from "./ui";
import type { Auth } from "./client";
import { verificationOptions } from "./links";

export function VerifyEmail({ auth, email }: { auth: Auth; email: string }) {
  const { busy, feedback, run, setNotice } = useTask();
  const { refetch } = auth.useSession();
  return (
    <Page
      title="Confirm your email"
      hint={
        "Send a link to " + email + ", open it and return here to continue."
      }
    >
      {feedback}
      <Button
        label="Send verification link"
        disabled={busy}
        onPress={() =>
          run(async () => {
            check(
              await auth.sendVerificationEmail({
                email,
                ...verificationOptions(),
              }),
            );
            setNotice("Check your inbox. Return here after opening the link.");
          })
        }
      />
      <Button
        label="I verified my email"
        disabled={busy}
        onPress={() =>
          run(async () => {
            await refetch({ query: { disableCookieCache: true } });
            setNotice(
              "If this screen remains, check the link or sign in again.",
            );
          })
        }
      />
      <Button quiet label="Sign out" onPress={() => auth.signOut()} />
    </Page>
  );
}
type Identity = { id: string; name: string; email: string };
export function QaPlayer({ auth, user }: { auth: Auth; user: Identity }) {
  const client = useConvex();
  const row = useQuery(qa.mine, { authId: user.id });
  const [phone, setPhone] = useState("");
  const key = "fyp_qa_" + user.id;
  const [prefs, setPrefs] = useState<Preferences>(() => {
    try {
      const stored = SecureStore.getItem(key);
      if (stored) return JSON.parse(stored);
    } catch {}
    return { platform: "", skill: "Beginner" };
  });
  if (row === undefined)
    return (
      <Page title="Loading profile" hint="Checking your player account…">
        {null}
      </Page>
    );
  if (row && (!isOwner(row, user.id) || !row.phoneOtpVerified))
    return (
      <Page
        title="Account needs review"
        hint="This app requires an active player profile with a verified phone. Complete any account checks in the original QA app."
      >
        <Button label="Sign out" onPress={() => auth.signOut()} />
      </Page>
    );
  if (!row && !phone) return <Phone auth={auth} onVerified={setPhone} />;
  const player = row
    ? {
        name: row.fullName,
        username: row.username,
        city: row.city ?? "",
        photoUrl: row.photoURL ?? null,
        games: gamesFor(row),
        ...prefs,
      }
    : null;
  return (
    <Dashboard
      shared
      auth={auth}
      name={user.name}
      email={user.email}
      player={player}
      save={async (form) => {
        await saveQa(client, user, row, phone, form);
        const next = { platform: form.platform.trim(), skill: form.skill };
        await SecureStore.setItemAsync(key, JSON.stringify(next));
        setPrefs(next);
      }}
      upload={async ({ bytes }) => {
        if (!row) throw Error("Create a profile first.");
        await uploadQa(client, row._id, bytes);
      }}
    />
  );
}
