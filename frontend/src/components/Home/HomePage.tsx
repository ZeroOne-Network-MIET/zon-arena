import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '../Navbar';
import Hero from './Hero';
import LeaderboardHighlights from './LeaderboardHighlights';
import Quickstats from './Quickstats';
import Footer from '../Footer';
import JoinCommunity from './JoinCommunity';
import Team from './Team';

gsap.registerPlugin(ScrollTrigger);

const HomePage = () => {
    useEffect(() => {
        // Enable smooth scrolling
        gsap.to(window, {
            scrollTo: { y: 0, autoKill: false },
            duration: 0
        });

        // Add smooth scroll behavior
        const handleSmoothScroll = (e: Event) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'A' && target.getAttribute('href')?.startsWith('#')) {
                e.preventDefault();
                const id = target.getAttribute('href')?.slice(1);
                const element = document.getElementById(id || '');
                if (element) {
                    gsap.to(window, {
                        duration: 1,
                        scrollTo: { y: element, offsetY: 70 },
                        ease: 'power2.inOut'
                    });
                }
            }
        };

        document.addEventListener('click', handleSmoothScroll);
        
        return () => {
            document.removeEventListener('click', handleSmoothScroll);
            ScrollTrigger.getAll().forEach(trigger => trigger.kill());
        };
    }, []);

    return (
        <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <Navbar isLoggedIn={true}/>
            <Hero/>
            <LeaderboardHighlights/>
            <Quickstats/>
            <Team/>
            <JoinCommunity/>
            <Footer/>
        </div>
    )
}

export default HomePage 
