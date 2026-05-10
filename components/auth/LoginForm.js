"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import { getSession, signIn } from "next-auth/react";
import { useFormik } from "formik";
import * as Yup from "yup";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import AuthFrame from "@/components/auth/AuthFrame";

const validationSchema = Yup.object({
  email: Yup.string().email("Enter a valid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

export default function LoginForm({ registered = false }) {
  const router = useRouter();
  const [authError, setAuthError] = useState("");

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema,
    onSubmit: async (values, helpers) => {
      setAuthError("");

      try {
        const result = await signIn("credentials", {
          redirect: false,
          email: values.email.trim().toLowerCase(),
          password: values.password,
        });

        if (result?.error) {
          setAuthError("Invalid email or password");
          return;
        }

        const session = await getSession();
        const target = session?.user?.role === "manager" ? "/manager" : "/dashboard";

        router.replace(target);
        router.refresh();
      } catch (error) {
        setAuthError("Unable to sign in right now. Please try again.");
      } finally {
        helpers.setSubmitting(false);
      }
    },
  });

  return (
    <AuthFrame
      activePage="login"
      subtitle="Sign in with your QuickBites account to manage orders or place your next lunch order."
      title="Sign In to QuickBites"
    >
      <Box component="form" noValidate onSubmit={formik.handleSubmit}>
        <Stack spacing={2.25}>
          {registered ? (
            <Alert severity="success">Account created. Sign in to continue.</Alert>
          ) : null}

          {authError ? <Alert severity="error">{authError}</Alert> : null}

          <TextField
            autoComplete="email"
            error={formik.touched.email && Boolean(formik.errors.email)}
            fullWidth
            helperText={formik.touched.email ? formik.errors.email : " "}
            id="email"
            label="Email Address"
            name="email"
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            value={formik.values.email}
          />

          <TextField
            autoComplete="current-password"
            error={formik.touched.password && Boolean(formik.errors.password)}
            fullWidth
            helperText={formik.touched.password ? formik.errors.password : " "}
            id="password"
            label="Password"
            name="password"
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            type="password"
            value={formik.values.password}
          />

          <Button
            disabled={formik.isSubmitting}
            fullWidth
            size="large"
            type="submit"
            variant="contained"
          >
            {formik.isSubmitting ? "Signing In..." : "Sign In"}
          </Button>
        </Stack>
      </Box>

      <Typography align="center" sx={{ color: "text.secondary", mt: 3 }}>
        Don&apos;t have an account?{" "}
        <Link component={NextLink} href="/register" underline="hover">
          Register here
        </Link>
      </Typography>
    </AuthFrame>
  );
}
