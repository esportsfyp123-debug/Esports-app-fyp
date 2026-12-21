import { View, Image, Text } from "react-native";
import { s } from "./ui";
export function PlayerCard({
  player,
  email,
}: {
  player: {
    username: string;
    photoUrl: string | null;
    city: string;
    platform: string;
    skill: string;
    games: string[];
  };
  email: string;
}) {
  return (
    <View style={s.panel}>
      {player.photoUrl ? (
        <Image
          source={{ uri: player.photoUrl }}
          accessibilityLabel="Player avatar"
          style={{ width: 96, height: 96, borderRadius: 48 }}
        />
      ) : (
        <Text style={s.brand}>PLAYER PROFILE</Text>
      )}
      <Text style={s.title}>@{player.username}</Text>
      <Text style={s.body}>
        {email}
        {"\n"}
        {player.city} · {player.platform}
      </Text>
      <Text style={s.brand}>{player.skill.toUpperCase()}</Text>
      <Text style={s.body}>{player.games.join("  /  ")}</Text>
    </View>
  );
}
