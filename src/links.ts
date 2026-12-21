import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { qaSite } from "./client";

export function verificationOptions() {
  if (!qaSite) return { callbackURL: "esportsfyp://" };
  return Constants.appOwnership === "expo"
    ? { callbackURL: Linking.createURL("/", { scheme: "exp" }) }
    : {};
}
export function resetOptions() {
  if (!qaSite) return { redirectTo: "esportsfyp://reset-password" };
  return Constants.appOwnership === "expo"
    ? { redirectTo: Linking.createURL("/reset-password", { scheme: "exp" }) }
    : {};
}
