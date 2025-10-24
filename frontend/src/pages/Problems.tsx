import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Chip,
  Box,
  Button,
  ButtonGroup,
  CircularProgress,
  TextField,
  InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import problemService from '../services/problemService';
import type { Problem } from '../services/problemService';
import { useAuth } from '../contexts/AuthContext';

const Problems = () => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [filteredProblems, setFilteredProblems] = useState<Problem[]>([]);
  const [difficulty, setDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchProblems();
  }, []);

  useEffect(() => {
    filterProblems();
  }, [problems, difficulty, searchQuery]);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const data = await problemService.getAllProblems();
      setProblems(data);
    } catch (error) {
      console.error('Failed to fetch problems:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterProblems = () => {
    let filtered = problems;

    // Filter by difficulty
    if (difficulty !== 'all') {
      filtered = filtered.filter((p) => p.difficulty === difficulty);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter((p) =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredProblems(filtered);
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy':
        return 'success';
      case 'Medium':
        return 'warning';
      case 'Hard':
        return 'error';
      default:
        return 'default';
    }
  };

  const handleProblemClick = (problemId: number) => {
    navigate(`/problems/${problemId}`);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar isLoggedIn={isAuthenticated} />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
        <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
          Practice Problems
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Solve coding problems to improve your skills and prepare for interviews
        </Typography>

        {/* Filters */}
        <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <ButtonGroup variant="outlined">
            <Button
              variant={difficulty === 'all' ? 'contained' : 'outlined'}
              onClick={() => setDifficulty('all')}
            >
              All
            </Button>
            <Button
              variant={difficulty === 'Easy' ? 'contained' : 'outlined'}
              onClick={() => setDifficulty('Easy')}
              color="success"
            >
              Easy
            </Button>
            <Button
              variant={difficulty === 'Medium' ? 'contained' : 'outlined'}
              onClick={() => setDifficulty('Medium')}
              color="warning"
            >
              Medium
            </Button>
            <Button
              variant={difficulty === 'Hard' ? 'contained' : 'outlined'}
              onClick={() => setDifficulty('Hard')}
              color="error"
            >
              Hard
            </Button>
          </ButtonGroup>

          <TextField
            placeholder="Search problems..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{ flexGrow: 1, maxWidth: 400 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {/* Problems Grid */}
        {loading ? (
          <Box display="flex" justifyContent="center" py={8}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Showing {filteredProblems.length} problem{filteredProblems.length !== 1 ? 's' : ''}
            </Typography>
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: 'repeat(2, 1fr)',
                lg: 'repeat(3, 1fr)'
              },
              gap: 3
            }}>
              {filteredProblems.map((problem) => (
                <Box key={problem.id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardActionArea
                      onClick={() => handleProblemClick(problem.id)}
                      sx={{ flexGrow: 1 }}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            #{problem.id}
                          </Typography>
                          <Chip
                            label={problem.difficulty}
                            size="small"
                            color={getDifficultyColor(problem.difficulty)}
                          />
                        </Box>
                        <Typography variant="h6" component="h2" gutterBottom>
                          {problem.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                          }}
                        >
                          {problem.description}
                        </Typography>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Box>
              ))}
            </Box>

            {filteredProblems.length === 0 && (
              <Box textAlign="center" py={8}>
                <Typography variant="h6" color="text.secondary">
                  No problems found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Try adjusting your filters
                </Typography>
              </Box>
            )}
          </>
        )}
      </Container>
      <Footer />
    </Box>
  );
};

export default Problems;
