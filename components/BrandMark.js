import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export default function BrandMark() {
  return (
    <Box sx={{ alignItems: "center", display: "flex", gap: 1.5 }}>
      <Box
        aria-hidden="true"
        sx={{
          background: "linear-gradient(145deg, #f2b85a 0%, #d97706 100%)",
          border: "1px solid rgba(31, 57, 47, 0.18)",
          borderRadius: 3,
          boxShadow: "0 18px 36px rgba(117, 73, 5, 0.18)",
          height: 48,
          overflow: "hidden",
          position: "relative",
          width: 48,
        }}
      >
        <Box
          sx={{
            backgroundColor: "#fef3c7",
            borderRadius: 999,
            height: 8,
            left: 8,
            position: "absolute",
            right: 8,
            top: 13,
          }}
        />
        <Box
          sx={{
            backgroundColor: "#1f392f",
            borderRadius: 999,
            height: 12,
            left: 7,
            position: "absolute",
            right: 7,
            top: 20,
          }}
        />
        <Box
          sx={{
            backgroundColor: "#fff7ed",
            borderRadius: 999,
            bottom: 10,
            height: 8,
            left: 8,
            position: "absolute",
            right: 8,
          }}
        />
      </Box>
      <Box>
        <Typography
          sx={{
            color: "primary.main",
            fontFamily: "var(--font-serif)",
            fontSize: { xs: "1.15rem", sm: "1.3rem" },
            lineHeight: 1,
          }}
        >
          QuickBites
        </Typography>
        <Typography
          sx={{
            color: "text.secondary",
            fontSize: "0.72rem",
            fontWeight: 700,
            letterSpacing: "0.18em",
            mt: 0.4,
            textTransform: "uppercase",
          }}
        >
          Sandwich Delivery
        </Typography>
      </Box>
    </Box>
  );
}
