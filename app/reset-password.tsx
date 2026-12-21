import { router, useLocalSearchParams } from "expo-router";
import { Password } from "../src/Account";
import { connection } from "../src/client";
import { Button, Page } from "../src/ui";
export default function Reset() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const back = () => router.replace("/");
  if (!token || typeof token !== "string")
    return (
      <Page
        title="Invalid reset link"
        hint="Request a new link from the sign-in screen."
      >
        <Button label="Back to sign in" onPress={back} />
      </Page>
    );
  return <Password token={token} auth={connection!.auth} back={back} />;
}
