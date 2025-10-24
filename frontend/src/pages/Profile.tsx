import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Avatar,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import CodeIcon from '@mui/icons-material/Code';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../contexts/AuthContext';
import userService from '../services/userService';
import type { UserStats } from '../services/userService';
import submissionService from '../services/submissionService';
import type { Submission } from '../services/submissionService';

const Profile = () => {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      if (user) {
        const statsData = await userService.getUserStats(user.id);
        const submissionsData = await submissionService.getMySubmissions();
        
        setStats(statsData);
        setRecentSubmissions(submissionsData.slice(0, 10)); // Recent 10
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Accepted':
        return 'success';
      case 'Wrong Answer':
        return 'error';
      default:
        return 'warning';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar isLoggedIn={isAuthenticated} />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {/* User Info Card */}
          <Box sx={{ width: { xs: '100%', md: 'calc(33.333% - 16px)' } }}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    margin: '0 auto 16px',
                    bgcolor: 'primary.main',
                    fontSize: '2.5rem',
                  }}
                >
                  {user?.username.charAt(0).toUpperCase()}
                </Avatar>
                <Typography variant="h5" gutterBottom fontWeight="bold">
                  {user?.username}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                  <EmailIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {user?.email}
                  </Typography>
                </Box>
                {user?.is_admin && (
                  <Chip label="Admin" color="error" size="small" sx={{ mt: 1 }} />
                )}
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2 }}>
                  Member since {user && new Date(user.created_at).toLocaleDateString()}
                </Typography>
              </CardContent>
            </Card>
          </Box>

          {/* Stats Cards */}
          <Box sx={{ width: { xs: '100%', md: 'calc(66.666% - 16px)' } }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ width: { xs: 'calc(50% - 8px)', sm: 'calc(25% - 12px)' } }}>
                <Card>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <CodeIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4" fontWeight="bold">
                      {stats?.totalSubmissions || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Submissions
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
              <Box sx={{ width: { xs: 'calc(50% - 8px)', sm: 'calc(25% - 12px)' } }}>
                <Card>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <CheckCircleIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4" fontWeight="bold">
                      {stats?.acceptedSubmissions || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Accepted
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
              <Box sx={{ width: { xs: 'calc(50% - 8px)', sm: 'calc(25% - 12px)' } }}>
                <Card>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <PersonIcon color="info" sx={{ fontSize: 40, mb: 1 }} />
                    <Typography variant="h4" fontWeight="bold">
                      {stats?.problemsSolved || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Problems Solved
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
              <Box sx={{ width: { xs: 'calc(50% - 8px)', sm: 'calc(25% - 12px)' } }}>
                <Card>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" fontWeight="bold" color="primary">
                      #{stats?.rank || '-'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Global Rank
                    </Typography>
                  </CardContent>
                </Card>
              </Box>

            {/* Acceptance Rate */}
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Acceptance Rate
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ flexGrow: 1 }}>
                    <Box
                      sx={{
                        height: 20,
                        bgcolor: 'grey.200',
                        borderRadius: 2,
                        overflow: 'hidden',
                      }}
                    >
                      <Box
                        sx={{
                          height: '100%',
                          bgcolor: 'success.main',
                          width: `${
                            stats?.totalSubmissions
                              ? ((stats.acceptedSubmissions / stats.totalSubmissions) * 100).toFixed(0)
                              : 0
                          }%`,
                        }}
                      />
                    </Box>
                  </Box>
                  <Typography variant="h6" fontWeight="bold">
                    {stats?.totalSubmissions
                      ? ((stats.acceptedSubmissions / stats.totalSubmissions) * 100).toFixed(1)
                      : 0}
                    %
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>

          {/* Recent Submissions */}
          <Box sx={{ width: '100%', mt: 2 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Submissions
                </Typography>
                {recentSubmissions.length === 0 ? (
                  <Typography color="text.secondary">No submissions yet</Typography>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Problem</TableCell>
                          <TableCell>Language</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Time</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {recentSubmissions.map((submission) => (
                          <TableRow key={submission.id}>
                            <TableCell>#{submission.problem_id}</TableCell>
                            <TableCell>{submission.language}</TableCell>
                            <TableCell>
                              <Chip
                                label={submission.status}
                                size="small"
                                color={getStatusColor(submission.status)}
                              />
                            </TableCell>
                            <TableCell>
                              {new Date(submission.created_at).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Box>
        </Box>
        </Box>
      </Container>
      <Footer />
    </Box>
  );
};

export default Profile;
