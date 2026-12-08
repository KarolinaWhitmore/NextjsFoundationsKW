"use client";

import { Button } from "@repo/ui/components/button";
import { useFormStatus } from "react-dom";

export function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      className="h-11 w-full"
      disabled={pending}
      type="submit"
      variant="brand"
    >
      {pending ? "Submitting..." : "Send Message"}
    </Button>
  );
}
