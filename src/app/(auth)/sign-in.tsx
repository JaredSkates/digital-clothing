import { useAuth, useSignIn, useSSO } from "@clerk/expo";
import * as AuthSession from "expo-auth-session";
import { Link, type Href } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";

import {
  Button,
  Divider,
  ErrorText,
  Field,
  GoogleSignInButton,
  Screen,
} from "@/components/auth/auth-ui";
import { ThemedText } from "@/components/ui/themed-text";
import { useAuthAction } from "@/hooks/auth/use-auth-action";

WebBrowser.maybeCompleteAuthSession();

export default function SignInScreen() {
  const { isLoaded } = useAuth();
  const { signIn } = useSignIn();
  const { startSSOFlow } = useSSO();
  const { busy, error, run } = useAuthAction();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [needsCode, setNeedsCode] = useState(false);
  const off = !isLoaded || busy;

  // The root layout redirects on its own once the session is active.
  const finish = async (): Promise<string | undefined> => {
    const { error: finalizeError } = await signIn.finalize({
      navigate: () => {},
    });
    return finalizeError?.message;
  };

  const onSignIn = () =>
    run(async () => {
      const { error } = await signIn.password({
        emailAddress: email.trim(),
        password,
      });
      if (error) return error.message;
      if (signIn.status === "complete") return finish();
      if (signIn.status === "needs_client_trust") {
        await signIn.mfa.sendEmailCode(); // new device: Clerk emails a code
        setNeedsCode(true);
        return;
      }
      return "This account needs a verification step this app doesn't support yet.";
    });

  const onVerify = () =>
    run(async () => {
      const { error } = await signIn.mfa.verifyEmailCode({ code: code.trim() });
      if (error) return error.message;
      if (signIn.status === "complete") return finish();
      return "Sign-in couldn't be completed. Start over and try again.";
    });

  const onGoogle = () =>
    run(async () => {
      const {
        createdSessionId,
        setActive,
        signIn: gSignIn,
        signUp,
      } = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl: AuthSession.makeRedirectUri(),
      });
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        return;
      }
      // No session: closing the browser is silent; a half-finished flow is not.
      if (
        signUp?.status === "missing_requirements" ||
        gSignIn?.status === "needs_second_factor"
      ) {
        return "Google sign-in needs an extra step this app doesn't support. Use email instead.";
      }
    });

  if (needsCode) {
    return (
      <Screen
        title="Check your email"
        subtitle={`We sent a code to ${email.trim()}.`}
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
          title="Verify and sign in"
          onPress={onVerify}
          disabled={off || !code.trim()}
        />
        <Button
          link
          title="Send a new code"
          onPress={() =>
            run(async () => {
              await signIn.mfa.sendEmailCode();
            })
          }
          disabled={off}
        />
        <Button
          link
          title="Start over"
          onPress={() => {
            signIn.reset();
            setNeedsCode(false);
            setCode("");
          }}
          disabled={busy}
        />
      </Screen>
    );
  }

  return (
    <Screen title="Welcome back" subtitle="Sign in to your wardrobe">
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
        placeholder="Enter your password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
      />
      <ErrorText>{error}</ErrorText>
      <Button
        title="Sign in"
        onPress={onSignIn}
        disabled={off || !email.trim() || !password}
      />
      <Divider />
      <GoogleSignInButton onPress={onGoogle} disabled={off} />
      <Link href={"/sign-up" as Href} style={{ alignSelf: "center" }}>
        <ThemedText
          type="small"
          themeColor="primary"
          style={{ textAlign: "center" }}
        >
          Don&apos;t have an account? Sign up
        </ThemedText>
      </Link>
    </Screen>
  );
}
