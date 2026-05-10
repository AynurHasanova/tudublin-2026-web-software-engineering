"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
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
  name: Yup.string().trim().required("Full name is required"),
  email: Yup.string().email("Enter a valid email").required("Email is required"),
  password: Yup.string().min(6, "Minimum 6 characters").required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
});

export default function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema,
    onSubmit: async (values, helpers) => {
      setServerError("");

      try {
        const response = await fetch("/api/auth/register", {
          body: JSON.stringify({
            email: values.email.trim().toLowerCase(),
            name: values.name.trim(),
            password: values.password,
          }),
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
        });

        if (response.ok) {
          router.push("/login?registered=1");
          return;
        }

        const data = await response.json().catch(() => null);
        setServerError(data?.message || "Unable to create your account");
      } catch (error) {
        setServerError("Unable to create your account right now. Please try again.");
      } finally {
        helpers.setSubmitting(false);
      }
    },
  });

  return (
    <AuthFrame
      activePage="register"
      subtitle="Create a customer account to browse products, build your cart, and place sandwich orders."
      title="Create an Account"
    >
      <Box component="form" noValidate onSubmit={formik.handleSubmit}>
        <Stack spacing={2.25}>
          {serverError ? <Alert severity="error">{serverError}</Alert> : null}

          <TextField
            autoComplete="name"
            error={formik.touched.name && Boolean(formik.errors.name)}
            fullWidth
            helperText={formik.touched.name ? formik.errors.name : " "}
            id="name"
            label="Full Name"
            name="name"
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            value={formik.values.name}
          />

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

          <Stack direction={{ sm: "row", xs: "column" }} spacing={2.25}>
            <TextField
              autoComplete="new-password"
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

            <TextField
              autoComplete="new-password"
              error={formik.touched.confirmPassword && Boolean(formik.errors.confirmPassword)}
              fullWidth
              helperText={
                formik.touched.confirmPassword ? formik.errors.confirmPassword : " "
              }
              id="confirmPassword"
              label="Confirm Password"
              name="confirmPassword"
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              type="password"
              value={formik.values.confirmPassword}
            />
          </Stack>

          <Button
            disabled={formik.isSubmitting}
            fullWidth
            size="large"
            type="submit"
            variant="contained"
          >
            {formik.isSubmitting ? "Creating Account..." : "Create Account"}
          </Button>
        </Stack>
      </Box>

      <Typography align="center" sx={{ color: "text.secondary", mt: 3 }}>
        Already have an account?{" "}
        <Link component={NextLink} href="/login" underline="hover">
          Sign in
        </Link>
      </Typography>
    </AuthFrame>
  );
}
