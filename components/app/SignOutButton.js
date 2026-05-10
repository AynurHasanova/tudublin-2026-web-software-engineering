"use client";

import LogoutRounded from "@mui/icons-material/LogoutRounded";
import Button from "@mui/material/Button";
import { signOut } from "next-auth/react";

export default function SignOutButton() {
  return (
    <Button
      onClick={() => signOut({ callbackUrl: "/login" })}
      startIcon={<LogoutRounded />}
      sx={{ borderRadius: 999, px: 2.2 }}
      variant="outlined"
    >
      Logout
    </Button>
  );
}
