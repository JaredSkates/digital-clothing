import { useAuth, useSignUp } from "@clerk/expo";
import { Link, type Href } from "expo-router";
import { useState } from "react";

import { Button, ErrorText, Field, Screen } from "@/components/auth/auth-ui";
import { ThemedText } from "@/components/ui/themed-text";
import { useAuthAction } from "@/hooks/auth/use-auth-action";

export default function SignUpScreen() {
  const { isLoaded } = useAuth();
  const { signUp } = useSignUp();
  const { busy, error, run } = useAuthAction();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [needsCode, setNeedsCode] = useState(false);
  const off = !isLoaded || busy;

  const onSignUp = () =>
    run(async () => {
      const { error } = await signUp.password({
        emailAddress: email.trim(),
        password,
      });
      if (error) return error.message;
      const sent = await signUp.verifications.sendEmailCode();
      if (sent.error) return sent.error.message;
      setNeedsCode(true);
    });

  const onVerify = () =>
    run(async () => {
      const { error } = await signUp.verifications.verifyEmailCode({
        code: code.trim(),
      });
      if (error) return error.message;
      if (signUp.status === "missing_requirements") {
        console.log(
          "Missing:",
          signUp.missingFields,
          "Unverified:",
          signUp.unverifiedFields,
        );
        return `Missing required fields: ${signUp.missingFields.join(", ")}`;
      }
      // The root layout redirects on its own once the session is active.
      await signUp.finalize({ navigate: () => {} });
    });

  if (needsCode) {
    return (
      <Screen
        title="Verify your email"
        subtitle={`Enter the code sent to ${email.trim()}. Check spam if it's missing.`}
      >
        <Field
          label="Verification code"
          placeholder="Enter verification code"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          autoComplete="one-time-code"
        />
        <ErrorText>{error}</ErrorText>
        <Button
          title="Verify email"
          onPress={onVerify}
          disabled={off || !code.trim()}
        />
        <Button
          link
          title="Send a new code"
          onPress={() =>
            run(async () => {
              await signUp.verifications.sendEmailCode();
            })
          }
          disabled={off}
        />
        <Button
          link
          title="Use a different email"
          onPress={() => {
            setNeedsCode(false);
            setCode("");
          }}
          disabled={busy}
        />
      </Screen>
    );
  }

  return (
    <Screen title="Create your account" subtitle="Start building your wardrobe">
      <Field
        label="Email"
        placeholder="you@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
      />
      <Field
        label="Password"
        placeholder="Create a password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password-new"
      />
      <ErrorText>{error}</ErrorText>
      <Button
        title="Create account"
        onPress={onSignUp}
        disabled={off || !email.trim() || !password}
      />
      <Link href={"/sign-in" as Href} style={{ alignSelf: "center" }}>
        <ThemedText
          type="small"
          themeColor="textSecondary"
          style={{ textAlign: "center" }}
        >
          Already have an account? Sign in
        </ThemedText>
      </Link>
    </Screen>
  );
}
