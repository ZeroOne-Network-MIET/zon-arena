import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  CircularProgress,
  TextField,
  InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import userService from '../services/userService';
import { useAuth } from '../contexts/AuthContext';

interface LeaderboardUser {
  rank: number;
  id: number;
  username: string;
  email: string;
  problems_solved: number;
  total_submissions: number;
  acceptance_rate?: number;
}

const Leaderboard = () => {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<LeaderboardUser[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchQuery]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const data = await userService.getLeaderboard(100);
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    if (!searchQuery) {
      setFilteredUsers(users);
      return;
    }

    const filtered = users.filter((user) =>
      user.username.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredUsers(filtered);
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'gold';
    if (rank === 2) return 'silver';
    if (rank === 3) return '#CD7F32'; // bronze
    return 'inherit';
  };

  const getRankIcon = (rank: number) => {
    if (rank <= 3) {
      return <EmojiEventsIcon sx={{ color: getRankColor(rank), fontSize: 32 }} />;
    }
    return null;
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar isLoggedIn={isAuthenticated} />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
        <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
          Global Leaderboard
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Top performers in ZON Arena
        </Typography>

        <Box sx={{ mb: 3 }}>
          <TextField
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{ width: { xs: '100%', sm: 400 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {loading ? (
          <Box display="flex" justifyContent="center" py={8}>
            <CircularProgress />
          </Box>
        ) : filteredUsers.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No users found
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell align="center"><strong>Rank</strong></TableCell>
                  <TableCell><strong>User</strong></TableCell>
                  <TableCell align="center"><strong>Problems Solved</strong></TableCell>
                  <TableCell align="center"><strong>Total Submissions</strong></TableCell>
                  <TableCell align="center"><strong>Acceptance Rate</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow
                    key={user.id}
                    hover
                    sx={{
                      bgcolor:
                        user.rank <= 3
                          ? `${getRankColor(user.rank)}15`
                          : 'inherit',
                    }}
                  >
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                        {getRankIcon(user.rank)}
                        <Typography
                          variant="h6"
                          fontWeight={user.rank <= 3 ? 'bold' : 'normal'}
                          sx={{ color: getRankColor(user.rank) }}
                        >
                          {user.rank}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {user.username.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography fontWeight="medium">{user.username}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {user.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={user.problems_solved}
                        color="success"
                        size="small"
                        sx={{ fontWeight: 'bold', minWidth: 50 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Typography>{user.total_submissions}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography>
                        {user.acceptance_rate
                          ? `${user.acceptance_rate.toFixed(1)}%`
                          : user.total_submissions > 0
                          ? `${((user.problems_solved / user.total_submissions) * 100).toFixed(1)}%`
                          : '0%'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>
      <Footer />
    </Box>
  );
};

export default Leaderboard;
