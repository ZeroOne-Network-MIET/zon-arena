import React from "react";
import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { Link } from "react-router-dom";
import theme from "../theme";
import logo from "../assets/logoop.png";

interface NavItem {
  label: string;
  path: string;
}

const guestLinks: NavItem[] = [
  { label: "Login", path: "/login" },
  { label: "Register", path: "/register" },
];

const userLinks: NavItem[] = [
  { label: "Problems", path: "/problems" },
  { label: "Contests", path: "/contests" },
  { label: "Leaderboard", path: "/leaderboard" },
  { label: "Profile", path: "/profile" },
];

interface NavbarProps {
  isLoggedIn: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ isLoggedIn }) => {
  const navItems = isLoggedIn ? userLinks : guestLinks;

  return (
    <AppBar position="fixed" sx={{ backgroundColor: theme.palette.primary.main }}>
      <Toolbar>
        <img
          src={logo}
          alt="Logo"
          style={{ width: 60, height: 50, marginRight: 20 , borderRadius: 30}}
        />
        <Typography
          variant="h6"
          color={theme.palette.secondary.main}
          sx={{ flexGrow: 1 }}
        >
          ZON Arena
        </Typography>

        {navItems.map((item) => (
          <Button
            key={item.label}
            component={Link}
            to={item.path}
            sx={{
              color: theme.palette.secondary.main,
              marginRight: 3,
              "&:hover": {
                backgroundColor: theme.palette.secondary.main,
                color: theme.palette.primary.main,
              },
            }}
          >
            {item.label}
          </Button>
        ))}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
