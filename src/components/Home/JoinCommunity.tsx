import { Box, Typography, Grid, Card, CardActionArea, CardMedia, CardContent } from "@mui/material";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import theme from "../../theme";

// import your QR images
import qrDiscordWalkthrough from "../../assets/discordwalk.png";
import qrDiscord from "../../assets/discord.png";
import qrWhatsapp from "../../assets/whatsapp.png";
import qrLinkedin from "../../assets/linkedin.png";
import qrInstagram from "../../assets/instagram.png";

gsap.registerPlugin(ScrollTrigger);

const JoinCommunity = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  const communities = [
    { name: "Discord Walkthrough", qr: qrDiscordWalkthrough, link: "https://youtu.be/W2U6PP4WzWc?si=D3SMYhRCxkNHQXcz" },
    { name: "Discord", qr: qrDiscord, link: "https://discord.gg/DTpeqwGw6u" },
    { name: "WhatsApp", qr: qrWhatsapp, link: "https://chat.whatsapp.com/ITbiv5Sv9Be9anGWJYZ8wY?mode=ems_share_t" },
    { name: "LinkedIn", qr: qrLinkedin, link: "https://www.linkedin.com/company/zeroonenetwork/" },
    { name: "Instagram", qr: qrInstagram, link: "https://www.instagram.com/network.zeroone/" },
  ];

  useEffect(() => {
    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      const ctx = gsap.context(() => {
        // Title animation
        gsap.from(titleRef.current, {
          scrollTrigger: {
            trigger: titleRef.current,
            start: "top 80%",
            toggleActions: "play none none none"
          },
          opacity: 0,
          scale: 0.8,
          duration: 0.8,
          ease: "power2.out"
        });

        // Community cards slide up from bottom with stagger
        const communityCards = cardsRef.current?.querySelectorAll(".community-card");
        if (communityCards && communityCards.length > 0) {
          // Set initial state
          gsap.set(communityCards, { opacity: 0, y: 80 });
          
          // Animate in
          gsap.to(communityCards, {
            scrollTrigger: {
              trigger: cardsRef.current,
              start: "top 75%",
              toggleActions: "play none none none"
            },
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out"
          });
        }
      }, sectionRef);

      return () => ctx.revert();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Box ref={sectionRef} sx={{ py: 8, backgroundColor: theme.palette.background.paper }}>
      <Box ref={titleRef}>
      <Typography
        variant="h1"
        sx={{ textAlign: "center", fontWeight: "bold", mb: 6, color: theme.palette.primary.main }}
      >
        Join Our Community
      </Typography>
      </Box>

      <Grid ref={cardsRef} container spacing={4} justifyContent="center">
        {communities.map((c) => (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }} key={c.name}>
            <Card
                className="community-card"
                sx={{
                    borderRadius: 3,
                    boxShadow: 3,
                    backgroundColor: theme.palette.primary.main,
                    color: theme.palette.secondary.main,
                    transition: "all 0.3s ease",
                    "&:hover": {
                    backgroundColor: theme.palette.secondary.main,
                    color: theme.palette.primary.main,
                    transform: "translateY(-5px)", 
                    },
                }}
                >
                <CardActionArea
                    component="a"
                    href={c.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ height: "100%" }}
                >
                    <CardMedia
                    component="img"
                    image={c.qr}
                    alt={`${c.name} QR`}
                    sx={{
                        p: 2,
                        height: 200,
                        objectFit: "contain",
                        filter: "grayscale(0)",
                        transition: "filter 0.3s ease",
                        "&:hover": {
                        filter: "grayscale(100%) invert(1)", 
                        },
                    }}
                    />
                    <CardContent sx={{ textAlign: "center" }}>
                    <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                        {c.name}
                    </Typography>
                    </CardContent>
                </CardActionArea>
            </Card>

          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default JoinCommunity;
