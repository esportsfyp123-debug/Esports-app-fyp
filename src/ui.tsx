import { useState, type ReactNode } from "react";
import {
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  type TextInputProps,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ConvexError } from "convex/values";
import { COLORS as c } from "./theme";

export function Page({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.backgroundDark }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 520,
              alignSelf: "center",
              padding: 24,
              paddingVertical: 36,
              gap: 17,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                gap: 10,
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <Ionicons name="game-controller" size={32} color={c.accent} />
              <Text style={s.brand}>ESPORTS FYP</Text>
            </View>
            <Text accessibilityRole="header" style={s.title}>
              {title}
            </Text>
            <Text style={s.body}>{hint}</Text>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 7 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor="#aaa"
        style={s.input}
        {...props}
      />
    </View>
  );
}
export function Button({
  label,
  onPress,
  quiet = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  quiet?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: quiet ? "transparent" : c.accent,
        opacity: pressed || disabled ? 0.55 : 1,
        borderRadius: 14,
        padding: 14,
        minHeight: 48,
      })}
    >
      <Text
        style={{
          color: quiet ? c.accent : "#091724",
          textAlign: "center",
          fontSize: 16,
          fontWeight: "700",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function useTask() {
  const [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  async function run(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      await work();
    } catch (err) {
      setNotice(
        err instanceof ConvexError
          ? String(err.data)
          : err instanceof Error
            ? err.message
            : "Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return {
    run,
    busy,
    setNotice,
    feedback: busy ? (
      <ActivityIndicator color={c.accent} />
    ) : notice ? (
      <Text accessibilityRole="alert" style={s.body}>
        {notice}
      </Text>
    ) : null,
  };
}
export function check(result: {
  error: { message?: string; code?: string } | null;
}) {
  if (
    result.error?.code === "INVALID_ORIGIN" ||
    result.error?.code === "INVALID_CALLBACK_URL"
  )
    throw Error(
      "This build is not approved by the sign-in service. Use compatible Expo Go or ask the QA owner to approve the app scheme.",
    );
  if (result.error)
    throw Error(result.error.message || "Request failed. Please try again.");
}
export const s = StyleSheet.create({
  title: { fontSize: 34, fontWeight: "800", letterSpacing: -1, color: c.text },
  brand: { fontSize: 14, fontWeight: "900", color: c.text, letterSpacing: 2 },
  body: { color: "#ccc", fontSize: 16, lineHeight: 23 },
  label: { color: c.text, fontWeight: "600", fontSize: 15 },
  input: {
    color: c.text,
    borderWidth: 1,
    borderColor: "#676767",
    backgroundColor: c.cardDark,
    fontSize: 16,
    padding: 14,
    borderRadius: 12,
  },
  panel: {
    backgroundColor: c.cardDark,
    borderRadius: 18,
    padding: 20,
    gap: 14,
  },
});
