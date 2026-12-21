import { useConvexAuth } from "convex/react";
import { useLocalSearchParams } from "expo-router";
import { QaPlayer, VerifyEmail } from "../src/QaPlayer";
import { connection, qaSite } from "../src/client";
import { Account } from "../src/Account";
import { Phone } from "../src/Phone";
import { Page, Button } from "../src/ui";
import { Player } from "../src/Player";

export default function Home() {
  const auth = connection!.auth;
  const session = auth.useSession();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { error } = useLocalSearchParams<{ error: string }>();
  if (session.isPending)
    return (
      <Page title="Esports FYP" hint="Restoring your session…">
        {null}
      </Page>
    );
  if (!session.data)
    return (
      <Account
        auth={auth}
        initialNotice={
          error
            ? "This link is invalid or expired. Request another verification email."
            : ""
        }
      />
    );
  const user = session.data.user;
  if (qaSite && !user.emailVerified)
    return <VerifyEmail auth={auth} email={user.email} />;
  if (!user.emailVerified)
    return (
      <Page
        title="Verify your email"
        hint="Open the verification email before signing in."
      >
        <Button label="Sign out" onPress={() => auth.signOut()} />
      </Page>
    );
  if (!qaSite && !user.phoneNumberVerified) return <Phone auth={auth} />;
  if (!isAuthenticated)
    return (
      <Page
        title={isLoading ? "Signing in…" : "Connection interrupted"}
        hint="Waiting for a secure connection to the player database."
      >
        <Button label="Sign out" onPress={() => auth.signOut()} />
      </Page>
    );
  if (qaSite) return <QaPlayer key={user.id} auth={auth} user={user} />;
  return (
    <Player key={user.id} auth={auth} name={user.name} email={user.email} />
  );
}
