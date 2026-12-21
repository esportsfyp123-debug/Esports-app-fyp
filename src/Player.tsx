import { useState } from "react";
import { PlayerCard } from "./PlayerCard";
import { Text, View } from "react-native";
import * as Picker from "expo-image-picker";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../convex/_generated/api";
import { Page, Button, Field, useTask, check, s } from "./ui";
import type { Auth } from "./client";
import { Password } from "./Account";
import type { FunctionReturnType } from "convex/server";
type Profile = FunctionReturnType<typeof api.players.mine>;
type Props = { auth: Auth; name: string; email: string };
export function Player(props: Props) {
  const { auth, email } = props;
  const player = useQuery(api.players.mine);
  const upload = useAction(api.players.upload);
  const [screen, open] = useState<"home" | "edit" | "password">("home");
  const { run, busy, feedback } = useTask();
  const home = () => open("home");
  if (player === undefined)
    return (
      <Page title="Loading profile" hint="Getting your player details…">
        {null}
      </Page>
    );
  if (screen === "password") return <Password auth={auth} back={home} />;
  if (!player || screen === "edit")
    return <Editor player={player} {...props} back={home} />;
  return (
    <Page title={"Welcome, " + player.name} hint="Player dashboard">
      <PlayerCard player={player} email={email} />
      {feedback}
      <Button label="Edit profile" onPress={() => open("edit")} />
      <Button
        quiet
        disabled={busy}
        label="Choose profile photo"
        onPress={() =>
          run(async () => {
            const image = await Picker.launchImageLibraryAsync({
              mediaTypes: ["images"],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.65,
            });
            if (image.canceled) return;
            const bytes = await (
              await fetch(image.assets[0].uri)
            ).arrayBuffer();
            if (bytes.byteLength > 2000000)
              throw Error("Choose a smaller photo (under 2 MB).");
            await upload({ bytes });
          })
        }
      />
      <Button quiet label="Change password" onPress={() => open("password")} />
      <Button
        quiet
        label="Sign out"
        onPress={() => run(async () => check(await auth.signOut()))}
      />
    </Page>
  );
}

function Editor({
  player,
  auth,
  name: initial,
  back,
}: Props & { player: Profile; back: () => void }) {
  const save = useMutation(api.players.save);
  const [name, setName] = useState(player?.name ?? initial),
    [username, setUsername] = useState(player?.username ?? ""),
    [city, setCity] = useState(player?.city ?? "");
  const [platform, setPlatform] = useState(player?.platform ?? ""),
    [games, setGames] = useState(player?.games.join(", ") ?? "");
  const [skill, setSkill] = useState<NonNullable<Profile>["skill"]>(
    player?.skill ?? "Beginner",
  );
  const { busy, run, feedback } = useTask();
  return (
    <Page
      title={player ? "Edit profile" : "Build your profile"}
      hint={
        player
          ? "Keep your player details up to date."
          : "Step 3 of 3  ·  Choose your unique player name."
      }
    >
      <Field
        label="Full name"
        autoCapitalize="words"
        value={name}
        onChangeText={setName}
      />
      <Field
        label="Username"
        value={username}
        maxLength={24}
        onChangeText={setUsername}
      />
      <Field
        label="City"
        autoCapitalize="words"
        value={city}
        onChangeText={setCity}
      />
      <Field
        label="Gaming platform"
        placeholder="PC, console or mobile"
        value={platform}
        onChangeText={setPlatform}
      />
      <Field
        label="Favourite games (comma separated)"
        value={games}
        onChangeText={setGames}
      />
      <Text style={s.label}>Skill level</Text>
      <View style={s.panel}>
        {(["Beginner", "Intermediate", "Advanced"] as const).map((item) => (
          <Button
            key={item}
            quiet={item !== skill}
            label={item}
            onPress={() => setSkill(item)}
          />
        ))}
      </View>
      {feedback}
      <Button
        label="Save profile"
        disabled={busy}
        onPress={() =>
          run(async () => {
            await save({
              name,
              username,
              city,
              platform,
              games: games.split(","),
              skill,
            });
            back();
          })
        }
      />
      <Button
        quiet
        label={player ? "Cancel" : "Sign out"}
        onPress={
          player ? back : () => run(async () => check(await auth.signOut()))
        }
      />
    </Page>
  );
}
