import { Box, Typography, Link } from "@mui/material";
import theme from "../theme";

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: theme.palette.primary.main,
        color: theme.palette.secondary.main,
        py: 3,
        px: 2,
        mt: "auto",
        textAlign: "center",
      }}
    >
      <Typography variant="body1">© 2025 ZON Arena. All rights reserved.</Typography>
      <Box mt={1}>
        <Link href="/" sx={{ color: theme.palette.secondary.main, mx: 1 }}>
          About
        </Link>
        <Link href="/" sx={{ color: theme.palette.secondary.main, mx: 1 }}>
          Contact
        </Link>
        <Link href="/" sx={{ color: theme.palette.secondary.main, mx: 1 }}>
          Privacy Policy
        </Link>
      </Box>
    </Box>
  );
};

export default Footer;
