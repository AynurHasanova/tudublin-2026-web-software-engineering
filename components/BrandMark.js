import NextLink from "next/link";

import Box from "@mui/material/Box";

export default function BrandMark() {
  return (
    <Box
      component={NextLink}
      href="/"
      sx={{ alignItems: "center", display: "flex", lineHeight: 0 }}
    >
      <Box
        alt="QuickBites Sandwich Delivery"
        component="img"
        src="/images/logo/9464b538-8290-46e4-ab69-eff163a47fdf.png"
        sx={{
          display: "block",
          height: { xs: 60, sm: 72 },
          objectFit: "contain",
          width: "auto",
        }}
      />
    </Box>
  );
}
