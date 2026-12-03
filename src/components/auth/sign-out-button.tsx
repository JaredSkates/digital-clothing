import { useAuth } from "@clerk/expo";

import { Button, ErrorText } from "@/components/auth/auth-ui";
import { useAuthAction } from "@/hooks/auth/use-auth-action";

// The root layout swaps to the sign-in screens by itself after sign-out.
export function SignOutButton() {
  const { signOut } = useAuth();
  const { busy, error, run } = useAuthAction();

  return (
    <>
      <Button
        title="Sign out"
        onPress={() => run(() => signOut())}
        disabled={busy}
      />
      <ErrorText>{error}</ErrorText>
    </>
  );
}
