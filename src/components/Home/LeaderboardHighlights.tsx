import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Avatar, Button } from "@mui/material";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import theme from "../../theme";

gsap.registerPlugin(ScrollTrigger);

const LeaderboardHighlights = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  // Example data
  const topCoders = [
    { name: "Saksham Singh Jamwal", points: 2450 },
    { name: "Daksh Choudhary", points: 2300 },
    { name: "Akshit Chadgal", points: 2150 },
    { name: "Paramnoor Singh", points: 2000 },
    { name: "Karan Kirti Sharma", points: 1900 },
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

      // Table animation
      gsap.from(tableRef.current, {
        scrollTrigger: {
          trigger: tableRef.current,
          start: "top 80%",
          toggleActions: "play none none none"
        },
        opacity: 0,
        y: 50,
        duration: 0.8,
        ease: "power2.out"
      });

      // Table rows stagger animation
      const rows = tableRef.current?.querySelectorAll("tbody tr");
      if (rows) {
        gsap.from(rows, {
          scrollTrigger: {
            trigger: tableRef.current,
            start: "top 75%",
            toggleActions: "play none none none"
          },
          opacity: 0,
          x: -30,
          duration: 0.5,
          stagger: 0.1,
          ease: "power2.out"
        });
      }

      // Button animation
      gsap.from(buttonRef.current, {
        scrollTrigger: {
          trigger: buttonRef.current,
          start: "top 85%",
          toggleActions: "play none none none"
        },
        opacity: 0,
        scale: 0.8,
        duration: 0.6,
        ease: "back.out(1.7)"
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <Box ref={sectionRef} sx={{ py: 8, backgroundColor: theme.palette.background.paper }}>
      <Box ref={titleRef}>
      <Typography
        variant="h1"
        sx={{ textAlign: "center", fontWeight: "bold", mb: 10, color: theme.palette.primary.main }}
      >
        Leaderboard Highlights
      </Typography>
      </Box>

      <TableContainer ref={tableRef} component={Paper} sx={{ maxWidth: 800, mx: "auto", borderRadius: 3, boxShadow: 3 }}>
        <Table>
          <TableHead sx={{ backgroundColor: theme.palette.primary.main }}>
            <TableRow>
              <TableCell sx={{ color: theme.palette.secondary.main, fontWeight: "bold" }}>Rank</TableCell>
              <TableCell sx={{ color: theme.palette.secondary.main, fontWeight: "bold" }}>Name</TableCell>
              <TableCell sx={{ color: theme.palette.secondary.main, fontWeight: "bold" }}>Points</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {topCoders.map((coder, index) => (
              <TableRow key={coder.name} hover>
                <TableCell>
                  <Avatar sx={{ 
                    bgcolor: theme.palette.primary.main, 
                    width: 30, 
                    height: 30, 
                    fontSize: "0.9rem" 
                    }}>
                    {index + 1}
                  </Avatar>
                </TableCell>
                <TableCell>{coder.name}</TableCell>
                <TableCell>{coder.points}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box ref={buttonRef} sx={{ textAlign: "center", mt: 4 }}>
        <Button variant="contained" sx={{
          px: 4,
          py: 1,
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.secondary.main,
          fontWeight: "bold",
          borderRadius: 2,
          "&:hover": {
            backgroundColor: theme.palette.secondary.main,
            color: theme.palette.primary.main,
            border: `0.25px solid ${theme.palette.primary.main}`
          },
        }}>
          View Full Leaderboard
        </Button>
      </Box>
    </Box>
  );
};

export default LeaderboardHighlights;
