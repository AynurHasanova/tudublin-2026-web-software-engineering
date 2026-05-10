import { alpha, createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    background: {
      default: "#f7f1e6",
      paper: "#fffdf8",
    },
    error: {
      main: "#b42318",
    },
    primary: {
      dark: "#17291f",
      main: "#1f392f",
    },
    secondary: {
      main: "#d97706",
    },
    success: {
      main: "#1d7a4d",
    },
    text: {
      primary: "#1f2937",
      secondary: "#5f6c63",
    },
  },
  shape: {
    borderRadius: 18,
  },
  typography: {
    fontFamily: "var(--font-sans)",
    h1: {
      fontFamily: "var(--font-serif)",
    },
    h2: {
      fontFamily: "var(--font-serif)",
    },
    h3: {
      fontFamily: "var(--font-serif)",
    },
    button: {
      fontWeight: 800,
      letterSpacing: "0.03em",
      textTransform: "none",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          boxShadow: "none",
          minHeight: 48,
        },
        contained: {
          "&:hover": {
            boxShadow: "none",
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: alpha("#ffffff", 0.88),
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
    },
  },
});

export default theme;
