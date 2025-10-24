import { Box, Grid, Paper, Typography } from "@mui/material";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import m1 from "../../assets/m1.png";
import m2 from "../../assets/m2.png";
import m3 from "../../assets/m3.png";
import m4 from "../../assets/m4.png";
import m5 from "../../assets/m5.png";
import m6 from "../../assets/m6.png";
import m7 from "../../assets/m7.png";
import m8 from "../../assets/m8.png";
import m9 from "../../assets/m9.png";
import m10 from "../../assets/m10.png";
import m11 from "../../assets/m11.png";
import m12 from "../../assets/m12.png";
import theme from "../../theme";

gsap.registerPlugin(ScrollTrigger);

const TeamSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const teamLinks =[
    "https://www.linkedin.com/in/dakshchoudhary",
    "https://www.linkedin.com/in/saksham-singh-jamwal/",
    "https://www.linkedin.com/in/akshit-chadgal/",
    "https://www.linkedin.com/in/sumit-singh-sambyal-442713291/",
    "https://www.linkedin.com/in/samar-ram-singh-chauhan-80a4ab384/",
    "https://www.linkedin.com/in/astitav-sharma-20159b313/",
    "https://www.linkedin.com/in/arhant-manhas-143840335/",
    "https://www.linkedin.com/in/vivek-sudan-467890276/",
    "https://www.linkedin.com/in/karan-kirti-sharma-a4193628a/",
    "https://www.linkedin.com/in/sraban-mondal-263856297/",
    "https://www.linkedin.com/in/radheykalra/",
    "https://www.linkedin.com/in/raghunandan19/",
  ];

  const images = [m1, m2, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12];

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

      // Team member cards with wave pattern stagger
      const teamCards = gridRef.current?.querySelectorAll(".team-member");
      if (teamCards) {
        gsap.from(teamCards, {
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 70%",
            toggleActions: "play none none none"
          },
          opacity: 0,
          scale: 0.3,
          rotation: -15,
          duration: 0.8,
          stagger: {
            amount: 1.2,
            from: "start",
            ease: "power2.inOut"
          },
          ease: "back.out(1.7)"
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <Box ref={sectionRef} sx={{ py: 8, textAlign: "center", marginLeft: "1rem", marginRight: "1rem"}}>
         <Box ref={titleRef}>
         <Typography
        variant="h1"
        sx={{
          textAlign: "center",
          fontWeight: "bold",
          mb: 10,
          color: theme.palette.primary.main,
        }}
      >
        Meet the Team
      </Typography>
      </Box>
      <Grid ref={gridRef} container spacing={3} justifyContent="center">
      {images.map((src, index) => (
          <Grid size={{ xs: 5, sm: 3, md: 2 }} key={index}>
            <Paper
              className="team-member"
              sx={{
                overflow: "hidden",
                cursor: "pointer"  
              }}
            >
              <a href={teamLinks[index]} target="_blank" rel="noopener noreferrer">
                <Box
                  component="img"
                  src={src}
                  alt={`Member ${index + 1}`}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover", 
                    display: "block"
                  }}
                />
              </a>
            </Paper>
          </Grid>
        ))}

      </Grid>
    </Box>
  );
};

export default TeamSection;
