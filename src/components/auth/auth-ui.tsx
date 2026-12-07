import { useSignInWithGoogle } from "@clerk/expo/google";
import Ionicons from "@react-native-vector-icons/ionicons";
import type { ReactNode } from "react";
import { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export function Screen({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ gap: Spacing.two }}>
          <ThemedText type="subtitle">{title}</ThemedText>
          {subtitle ? (
            <ThemedText themeColor="textSecondary">{subtitle}</ThemedText>
          ) : null}
        </View>
        {children}
      </ScrollView>
    </ThemedView>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const theme = useTheme();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = Boolean(props.secureTextEntry);

  return (
    <>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      {isPassword ? (
        <View
          style={[
            s.passwordInput,
            { backgroundColor: theme.backgroundCard },
          ]}
        >
          <TextInput
            placeholderTextColor={theme.textSecondary}
            autoCapitalize="none"
            {...props}
            secureTextEntry={!passwordVisible}
            style={[s.passwordTextInput, { color: theme.text }]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              passwordVisible ? "Hide password" : "Show password"
            }
            onPress={() => setPasswordVisible((visible) => !visible)}
            hitSlop={8}
            style={s.passwordToggle}
          >
            <Ionicons
              name={passwordVisible ? "eye" : "eye-off"}
              size={22}
              color={theme.textSecondary}
            />
          </Pressable>
        </View>
      ) : (
        <TextInput
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="none"
          {...props}
          style={[
            s.input,
            { color: theme.text, backgroundColor: theme.backgroundCard },
          ]}
        />
      )}
    </>
  );
}

export function Button({
  title,
  onPress,
  disabled,
  link,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  link?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={[
        link ? s.link : s.button,
        !link && { backgroundColor: theme.primary },
        disabled && { opacity: 0.6 },
      ]}
    >
      {link ? (
        <ThemedText type="link" themeColor="text">
          {title}
        </ThemedText>
      ) : (
        <ThemedText type="smallBold" themeColor="primaryText">
          {title}
        </ThemedText>
      )}
    </Pressable>
  );
}

export function Divider({ label = "OR" }: { label?: string }) {
  const theme = useTheme();
  return (
    <View style={s.divider}>
      <View
        style={[s.dividerLine, { backgroundColor: theme.backgroundForeground }]}
      />
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <View
        style={[s.dividerLine, { backgroundColor: theme.backgroundForeground }]}
      />
    </View>
  );
}

export function GoogleIcon({ size = 20 }: { size?: number }) {
  const theme = useTheme();
  return <Ionicons name="logo-google" size={size} color={theme.text} />;
}

export function GoogleSignInButton({
  onPress,
  disabled,
}: {
  onPress: () => void;
  disabled?: boolean;
}) {
  // Keep hook call if native Google module is preloaded; remove if unused.
  useSignInWithGoogle();
  const theme = useTheme();

  if (Platform.OS !== "ios" && Platform.OS !== "android") {
    return null;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={[
        s.googleButton,
        {
          flexDirection: "row",
          gap: Spacing.three,
          backgroundColor: theme.backgroundCard,
          shadowColor: "#000",
          borderColor: "#dddddd",
          borderWidth: 1,
          shadowRadius: 5,
        },
        disabled && { opacity: 0.6 },
      ]}
    >
      <GoogleIcon size={20} />
      <ThemedText type="smallBold">Continue with Google</ThemedText>
    </Pressable>
  );
}

export const ErrorText = ({ children }: { children?: string | null }) =>
  children ? (
    <ThemedText type="small" style={{ color: "#e5484d" }}>
      {children}
    </ThemedText>
  ) : null;

const s = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: Spacing.four,
    gap: Spacing.three,
  },
  input: { borderRadius: Spacing.two, padding: Spacing.three, fontSize: 16 },
  passwordInput: {
    borderRadius: Spacing.one,
    flexDirection: "row",
    alignItems: "center",
  },
  passwordTextInput: {
    flex: 1,
    padding: Spacing.three,
    fontSize: 16,
  },
  passwordToggle: { paddingHorizontal: Spacing.three },
  button: {
    height: 52,
    borderRadius: Spacing.two,
    alignItems: "center",
    justifyContent: "center",
  },
  link: { alignSelf: "flex-start" },
  googleButton: {
    height: 52,
    borderRadius: Spacing.two,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
});
