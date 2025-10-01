import { Box, Typography, Grid, Paper, Stack } from "@mui/material";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import theme from "../../theme";
import CountUp from "react-countup";  // 🚀 import here
import { useInView } from "react-intersection-observer"; // to trigger only when visible

gsap.registerPlugin(ScrollTrigger);

const Quickstats = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  const stats = [
    { label: "Users", value: 1000, suffix: "+", sub: "Active learners" },
    { label: "Departments", value: 10, suffix: "+", sub: "All semesters included" },
    { label: "Problems", value: 500, suffix: "+", sub: "DSA challenges" },
    { label: "Contests", value: 100, suffix: "+", sub: "Coding contests every year" },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title animation
      gsap.from(titleRef.current, {
        scrollTrigger: {
          trigger: titleRef.current,
          start: "top 80%",
          toggleActions: "play none none none"
        },
        opacity: 0,
        y: -30,
        duration: 0.8,
        ease: "power2.out"
      });

      // Cards stagger animation with scale and bounce
      const cards = cardsRef.current?.querySelectorAll(".stat-card");
      if (cards) {
        gsap.from(cards, {
          scrollTrigger: {
            trigger: cardsRef.current,
            start: "top 75%",
            toggleActions: "play none none none"
          },
          opacity: 0,
          scale: 0.5,
          y: 50,
          duration: 0.6,
          stagger: 0.15,
          ease: "back.out(1.7)"
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <Box
      ref={sectionRef}
      sx={{
        py: 8,
        backgroundColor: theme.palette.background.default,
      }}
    >
      <Box ref={titleRef}>
      <Typography
        variant="h1"
        sx={{
          textAlign: "center",
          fontWeight: "bold",
          mb: 6,
          color: theme.palette.primary.main,
        }}
      >
        Quick Stats
      </Typography>
      </Box>

      <Grid ref={cardsRef} container spacing={4} justifyContent="center">
        {stats.map((stat) => {
          const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 });

          return (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={stat.label} ref={ref}>
              <Paper
                className="stat-card"
                elevation={3}
                sx={{
                  p: 4,
                  textAlign: "center",
                  borderRadius: 3,
                }}
              >
                <Stack spacing={1}>
                  <Typography
                    variant="h3"
                    sx={{ fontWeight: "bold", color: theme.palette.primary.main }}
                  >
                    {inView ? (
                      <CountUp end={stat.value} duration={2} suffix={stat.suffix} />
                    ) : (
                      "0" + stat.suffix
                    )}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {stat.label}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {stat.sub}
                  </Typography>
                </Stack>
              </Paper>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default Quickstats;
