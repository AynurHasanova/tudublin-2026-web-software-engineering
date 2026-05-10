import NextLink from "next/link";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

import BrandMark from "@/components/BrandMark";

const navItems = [
  { href: "/login", label: "Login", key: "login" },
  { href: "/register", label: "Register", key: "register" },
];

export default function AuthFrame({ activePage, title, subtitle, children }) {
  return (
    <Box
      sx={{
        background:
          "radial-gradient(circle at top left, rgba(242, 184, 90, 0.28), transparent 28%), linear-gradient(180deg, #fbf8f2 0%, #f3ede1 100%)",
        minHeight: "100vh",
      }}
    >
      <AppBar
        color="transparent"
        elevation={0}
        position="static"
        sx={{
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(31, 57, 47, 0.08)",
          backgroundColor: "rgba(251, 248, 242, 0.78)",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 2, minHeight: 84 }}>
            <BrandMark />
            <Box sx={{ flexGrow: 1 }} />
            <Stack direction="row" spacing={1}>
              {navItems.map((item) => {
                const isActive = item.key === activePage;

                return (
                  <Button
                    key={item.key}
                    color={isActive ? "primary" : "inherit"}
                    component={NextLink}
                    href={item.href}
                    sx={{
                      borderColor: isActive ? "primary.main" : "rgba(31, 57, 47, 0.16)",
                      borderRadius: 999,
                      color: isActive ? "primary.main" : "text.primary",
                      px: 2.2,
                    }}
                    variant={isActive ? "contained" : "outlined"}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Container
        maxWidth="lg"
        sx={{
          alignItems: "center",
          display: "flex",
          minHeight: "calc(100vh - 84px)",
          py: { xs: 6, md: 9 },
        }}
      >
        <Box sx={{ mx: "auto", width: "100%", maxWidth: 560 }}>
          <Paper
            elevation={0}
            sx={{
              backgroundColor: "rgba(255, 252, 246, 0.92)",
              border: "1px solid rgba(31, 57, 47, 0.1)",
              borderRadius: 6,
              boxShadow: "0 28px 60px rgba(31, 57, 47, 0.12)",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                background:
                  "linear-gradient(135deg, rgba(31, 57, 47, 0.96) 0%, rgba(45, 84, 62, 0.94) 100%)",
                color: "common.white",
                px: { xs: 3, sm: 4 },
                py: { xs: 3.2, sm: 3.8 },
              }}
            >
              <Typography
                sx={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  mb: 1.5,
                  opacity: 0.72,
                  textTransform: "uppercase",
                }}
              >
                QuickBites Access
              </Typography>
              <Typography
                component="h1"
                sx={{
                  fontFamily: "var(--font-serif)",
                  fontSize: { xs: "2rem", sm: "2.45rem" },
                  lineHeight: 1.05,
                  mb: 1.25,
                }}
              >
                {title}
              </Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.8)", maxWidth: 420 }}>
                {subtitle}
              </Typography>
            </Box>

            <Box sx={{ px: { xs: 3, sm: 4 }, py: { xs: 3, sm: 4 } }}>{children}</Box>
          </Paper>

          <Typography
            align="center"
            sx={{
              color: "text.secondary",
              fontSize: "0.8rem",
              mt: 2.5,
            }}
          >
            QuickBites Sandwich Delivery
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
