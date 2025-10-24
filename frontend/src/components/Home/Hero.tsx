import { Box, Typography, Button, Stack, Grid } from "@mui/material";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import theme from "../../theme";
import logo from "../../assets/zonop.jpg";
import { Link } from "react-router-dom";

const Hero = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);
  const ytSrc="https://www.youtube.com/embed/o0bX1QXoldo?autoplay=1&mute=1&loop=1&playlist=o0bX1QXoldo&controls=0&modestbranding=1&showinfo=0&rel=0";

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set([titleRef.current, subtitleRef.current, descRef.current, buttonsRef.current, videoRef.current], {
        opacity: 0,
        y: 50
      });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.to(titleRef.current, { opacity: 1, y: 0, duration: 0.8 })
        .to(subtitleRef.current, { opacity: 1, y: 0, duration: 0.8 }, "-=0.4")
        .to(descRef.current, { opacity: 1, y: 0, duration: 0.8 }, "-=0.4")
        .to(buttonsRef.current, { opacity: 1, y: 0, duration: 0.8 }, "-=0.4")
        .to(videoRef.current, { opacity: 1, y: 0, duration: 1, ease: "power2.out" }, "-=0.6");
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <Box
      ref={heroRef}
      sx={{
        width: "100%",
        minHeight: "100vh",
        pt: "30px",
        backgroundColor: theme.palette.background.default,
        display: "flex",
        alignItems: "center",
        px: { xs: 2, md: 8 },
        overflow: "hidden",
      }}
    >
      <Grid container spacing={4} alignItems="center">
        {/* Left Side: Content */}
        <Grid size={{xs:12, md:6}}>
          <Box ref={titleRef}>
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: "2rem", md: "3.5rem" },
                fontWeight: "bold",
                color: theme.palette.primary.main,
                mb: 2,
              }}
            >
              Presenting
            </Typography>
          </Box>

          <Box ref={subtitleRef}>
            <Grid container spacing={2} alignItems="center" mb={2}>
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: "2rem", md: "3.5rem" },
                  fontWeight: "bold",
                  color: theme.palette.primary.main,
                  mb: 3,
                }}
              >
                ZON Arena by
              </Typography>
              <img
                src={logo}
                alt="Logo"
                style={{ width: 120, height: 50, marginBottom: "1rem" }}
              />
            </Grid>
          </Box>

          <Box ref={descRef}>
            <Typography
              variant="h6"
              sx={{
                fontSize: { xs: "0.9rem", md: "1.25rem" },
                mb: 4,
                color: theme.palette.primary.main,
              }}
            >
              Welcome to MIET's premier coding platform. Master algorithms, compete with peers, and level up your programming skills.
            </Typography>
          </Box>

          <Stack direction="row" spacing={2} ref={buttonsRef}>
            <Button
              component={Link}
              to="/register"
              variant="contained"
              sx={{
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.secondary.main,
                px: 3,
                "&:hover": {
                  backgroundColor: theme.palette.secondary.main,
                  color: theme.palette.primary.main,
                  border: `0.25px solid ${theme.palette.primary.main}`,
                },
              }}
            >
              Get Started
            </Button>
            <Button
              component={Link}
              to="/contests"
              variant="outlined"
              sx={{
                borderColor: theme.palette.primary.main,
                color: theme.palette.primary.main,
                px: 3,
                "&:hover": {
                  backgroundColor: theme.palette.primary.main,
                  color: theme.palette.secondary.main,
                },
              }}
            >
              Explore Contests
            </Button>
          </Stack>
        </Grid>

        {/* Right Side: YouTube Video */}
        <Grid size={{xs:12, md:6}} sx={{ display: { xs: "none", md: "block" } }}>
          <Box ref={videoRef}>
            <Box
              component="iframe"
              src={ytSrc}
              title="ZON Arena Trailer"
              allow="autoplay; encrypted-media"
              sx={{
                width: "100%",
                height: "auto",
                aspectRatio: "16/9",
                borderRadius: 2,
                boxShadow: 3,
              }}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Hero;
