import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ConvexProviderWithAuth } from "convex/react";
import { connection, usePlayerAuth } from "../src/client";
import { Page } from "../src/ui";
export default function Root() {
  if (!connection)
    return (
      <Page
        title="Development setup"
        hint="Connect the approved Esports FYP development backend to enable sign-in. Setup instructions are in the project README."
      >
        {null}
      </Page>
    );
  return (
    <ConvexProviderWithAuth client={connection.convex} useAuth={usePlayerAuth}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#121212" },
        }}
      />
    </ConvexProviderWithAuth>
  );
}
