import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  CircularProgress,
  Tabs,
  Tab,
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PeopleIcon from '@mui/icons-material/People';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import contestService from '../services/contestService';
import { useAuth } from '../contexts/AuthContext';

interface Contest {
  id: string;
  title: string;
  description: string;
  start_time: string;
  duration: number;
  max_participants?: number;
  is_public: boolean;
  participant_count?: number;
  is_registered?: boolean;
}

const Contests = () => {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchContests();
  }, []);

  const fetchContests = async () => {
    try {
      setLoading(true);
      const data = await contestService.getAllContests();
      setContests(data);
    } catch (error) {
      console.error('Failed to fetch contests:', error);
    } finally {
      setLoading(false);
    }
  };

  const getContestStatus = (contest: Contest) => {
    const now = new Date();
    const startTime = new Date(contest.start_time);
    const endTime = new Date(startTime.getTime() + contest.duration * 60000);

    if (now < startTime) {
      return 'upcoming';
    } else if (now >= startTime && now < endTime) {
      return 'ongoing';
    } else {
      return 'ended';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ongoing':
        return 'success';
      case 'upcoming':
        return 'info';
      case 'ended':
        return 'default';
      default:
        return 'default';
    }
  };

  const getTimeUntilStart = (startTime: string) => {
    const now = new Date();
    const start = new Date(startTime);
    const diff = start.getTime() - now.getTime();
    
    if (diff < 0) return 'Started';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `Starts in ${days}d ${hours}h`;
    if (hours > 0) return `Starts in ${hours}h ${minutes}m`;
    return `Starts in ${minutes}m`;
  };

  const filterContests = (status: string) => {
    return contests.filter((contest) => getContestStatus(contest) === status);
  };

  const handleJoinContest = async (contestId: string) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await contestService.joinContest(contestId);
      fetchContests(); // Refresh
    } catch (error) {
      console.error('Failed to join contest:', error);
    }
  };

  const handleViewContest = (contestId: string) => {
    navigate(`/contests/${contestId}`);
  };

  const renderContestCard = (contest: Contest) => {
    const status = getContestStatus(contest);

    return (
      <Box sx={{ width: { xs: '100%', sm: '50%', md: '33.33%' }, p: 1.5 }} key={contest.id}>
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <CardContent sx={{ flexGrow: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Chip
                icon={<EmojiEventsIcon />}
                label={status.toUpperCase()}
                size="small"
                color={getStatusColor(status)}
              />
              {contest.is_registered && (
                <Chip label="Registered" size="small" color="primary" />
              )}
            </Box>

            <Typography variant="h6" component="h2" gutterBottom fontWeight="bold">
              {contest.title}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                mb: 2,
              }}
            >
              {contest.description}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AccessTimeIcon fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  {status === 'upcoming'
                    ? getTimeUntilStart(contest.start_time)
                    : `Duration: ${contest.duration} minutes`}
                </Typography>
              </Box>
              {contest.participant_count !== undefined && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PeopleIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {contest.participant_count} participants
                  </Typography>
                </Box>
              )}
              <Typography variant="caption" color="text.secondary">
                Starts: {new Date(contest.start_time).toLocaleString()}
              </Typography>
            </Box>
          </CardContent>

          <CardActions>
            {status === 'ongoing' || contest.is_registered ? (
              <Button
                fullWidth
                variant="contained"
                onClick={() => handleViewContest(contest.id)}
              >
                {status === 'ongoing' ? 'Compete Now' : 'View Contest'}
              </Button>
            ) : status === 'upcoming' ? (
              <Button
                fullWidth
                variant="outlined"
                onClick={() => handleJoinContest(contest.id)}
                disabled={!isAuthenticated}
              >
                Register
              </Button>
            ) : (
              <Button
                fullWidth
                variant="text"
                onClick={() => handleViewContest(contest.id)}
              >
                View Results
              </Button>
            )}
          </CardActions>
        </Card>
      </Box>
    );
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar isLoggedIn={isAuthenticated} />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
        <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
          Contests
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Compete with others and climb the leaderboard
        </Typography>

        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
          <Tab label="All Contests" />
          <Tab label="Ongoing" />
          <Tab label="Upcoming" />
          <Tab label="Past" />
        </Tabs>

        {loading ? (
          <Box display="flex" justifyContent="center" py={8}>
            <CircularProgress />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', mx: -1.5 }}>
            {tabValue === 0 && contests.map((contest) => renderContestCard(contest))}
            {tabValue === 1 &&
              filterContests('ongoing').map((contest) => renderContestCard(contest))}
            {tabValue === 2 &&
              filterContests('upcoming').map((contest) => renderContestCard(contest))}
            {tabValue === 3 &&
              filterContests('ended').map((contest) => renderContestCard(contest))}

            {((tabValue === 0 && contests.length === 0) ||
              (tabValue === 1 && filterContests('ongoing').length === 0) ||
              (tabValue === 2 && filterContests('upcoming').length === 0) ||
              (tabValue === 3 && filterContests('ended').length === 0)) && (
              <Box sx={{ width: '100%' }}>
                <Box textAlign="center" py={8}>
                  <Typography variant="h6" color="text.secondary">
                    No contests available
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>
        )}
      </Container>
      <Footer />
    </Box>
  );
};

export default Contests;
