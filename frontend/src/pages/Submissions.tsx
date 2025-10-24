import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import submissionService from '../services/submissionService';
import type { Submission } from '../services/submissionService';
import { useAuth } from '../contexts/AuthContext';

const Submissions = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const data = await submissionService.getMySubmissions();
      setSubmissions(data);
    } catch (error) {
      console.error('Failed to fetch submissions:', error);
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
      case 'Time Limit Exceeded':
        return 'warning';
      case 'Runtime Error':
      case 'Compilation Error':
        return 'error';
      case 'Pending':
      case 'Running':
        return 'info';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar isLoggedIn={isAuthenticated} />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
        <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
          My Submissions
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          View all your code submissions and their results
        </Typography>

        {loading ? (
          <Box display="flex" justifyContent="center" py={8}>
            <CircularProgress />
          </Box>
        ) : submissions.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No submissions yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Start solving problems to see your submissions here
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>ID</strong></TableCell>
                  <TableCell><strong>Problem</strong></TableCell>
                  <TableCell><strong>Language</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Runtime</strong></TableCell>
                  <TableCell><strong>Memory</strong></TableCell>
                  <TableCell><strong>Submitted</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {submissions.map((submission) => (
                  <TableRow key={submission.id} hover>
                    <TableCell>#{submission.id}</TableCell>
                    <TableCell>Problem #{submission.problem_id}</TableCell>
                    <TableCell>
                      <Chip label={submission.language} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={submission.status}
                        size="small"
                        color={getStatusColor(submission.status)}
                      />
                    </TableCell>
                    <TableCell>
                      {submission.runtime ? `${submission.runtime.toFixed(3)}s` : '-'}
                    </TableCell>
                    <TableCell>
                      {submission.memory_used
                        ? `${(submission.memory_used / 1024).toFixed(2)} MB`
                        : '-'}
                    </TableCell>
                    <TableCell>{formatDate(submission.created_at)}</TableCell>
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

export default Submissions;
