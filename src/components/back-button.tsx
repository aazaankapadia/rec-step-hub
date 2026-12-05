"use client";

import { Button } from "@/components/ui/button";

export function BackButton() {
  return (
    <Button type="button" variant="outline" onClick={() => history.back()}>
      Go back
    </Button>
  );
}
