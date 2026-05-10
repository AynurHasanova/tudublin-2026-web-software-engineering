import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

import BrandMark from "@/components/BrandMark";
import SignOutButton from "@/components/app/SignOutButton";

export default function AuthenticatedShell({
  accent = "customer",
  children,
  footerText,
  headerBadge,
  subtitle,
  title,
  user,
}) {
  const accentBackground =
    accent === "manager"
      ? "radial-gradient(circle at top left, rgba(54, 116, 181, 0.18), transparent 24%), linear-gradient(180deg, #f3f6fa 0%, #edf2f6 100%)"
      : "radial-gradient(circle at top left, rgba(242, 184, 90, 0.2), transparent 24%), linear-gradient(180deg, #fbf8f2 0%, #f3ede1 100%)";

  return (
    <Box sx={{ background: accentBackground, minHeight: "100vh" }}>
      <AppBar
        color="transparent"
        elevation={0}
        position="static"
        sx={{
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(31, 57, 47, 0.08)",
          backgroundColor: "rgba(251, 248, 242, 0.82)",
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ gap: 2, minHeight: 88 }}>
            <BrandMark />
            <Box sx={{ flexGrow: 1 }} />
            <Stack
              direction={{ sm: "row", xs: "column" }}
              spacing={1.25}
              sx={{ alignItems: { sm: "center", xs: "flex-end" } }}
            >
              {headerBadge}
              <Chip
                label={`${user.name} · ${user.role}`}
                sx={{
                  backgroundColor: "rgba(255,255,255,0.9)",
                  border: "1px solid rgba(31, 57, 47, 0.12)",
                  fontWeight: 700,
                }}
              />
              <SignOutButton />
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 } }}>
        <Stack spacing={3}>
          <Box>
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: "0.78rem",
                fontWeight: 800,
                letterSpacing: "0.18em",
                mb: 1,
                textTransform: "uppercase",
              }}
            >
              QuickBites {accent === "manager" ? "Manager View" : "Customer View"}
            </Typography>
            <Typography
              component="h1"
              sx={{
                color: "primary.main",
                fontFamily: "var(--font-serif)",
                fontSize: { xs: "2rem", md: "2.6rem" },
                lineHeight: 1.02,
                mb: 1,
              }}
            >
              {title}
            </Typography>
            <Typography sx={{ color: "text.secondary", maxWidth: 720 }}>
              {subtitle}
            </Typography>
          </Box>

          {children}

          <Typography
            align="center"
            sx={{ color: "text.secondary", fontSize: "0.8rem", pt: 1 }}
          >
            {footerText}
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
