import React, { useMemo, useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
import {
  Quiz as QuizIcon,
  HelpOutline as QuestionIcon,
  People as PeopleIcon,
  EmojiEvents as TrophyIcon,
  Star as StarIcon,
  Leaderboard as LeaderboardIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import { getQuestions } from '../../services/questionService';
import { getQuizzes } from '../../services/quizService';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';

const gradientMap = {
  primary:   'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  secondary: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  success:   'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  warning:   'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  info:      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  error:     'linear-gradient(135deg, #f77062 0%, #fe5196 100%)',
};

const glowMap = {
  primary:   'rgba(102,126,234,0.45)',
  secondary: 'rgba(245,87,108,0.45)',
  success:   'rgba(0,242,254,0.45)',
  warning:   'rgba(56,249,215,0.45)',
  info:      'rgba(254,225,64,0.45)',
  error:     'rgba(254,81,150,0.45)',
};

const SCORE_FIELDS = ['puan', 'toplam_puan', 'score', 'skor', 'alinan_puan'];
const CORRECT_FIELDS = ['dogru_sayisi', 'dogru', 'correct_count', 'correctCount'];
const WRONG_FIELDS = ['yanlis_sayisi', 'yanlis', 'wrong_count', 'wrongCount'];

const parseNumber = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().replace(',', '.');
    if (!normalized) {
      return null;
    }

    const parsed = Number(normalized);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
};

const findFirstNumericField = (obj, fields) => {
  for (const field of fields) {
    const parsed = parseNumber(obj?.[field]);
    if (parsed !== null) {
      return parsed;
    }
  }

  return 0;
};

const getQuizLabel = (quiz) => {
  if (!quiz) {
    return 'Bilinmeyen Quiz';
  }

  return quiz.baslik || quiz.ad || quiz.quiz_adi || quiz.title || `${quiz.id.slice(0, 8)}...`;
};

const StatCard = ({ title, value, icon, color }) => (
  <Card
    sx={{
      background: gradientMap[color] || gradientMap.primary,
      borderRadius: '20px',
      border: 'none',
      boxShadow: `0 8px 32px ${glowMap[color] || 'rgba(102,126,234,0.35)'}`,
      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
      cursor: 'default',
      overflow: 'visible',
      '&:hover': {
        transform: 'translateY(-6px) scale(1.03)',
        boxShadow: `0 18px 48px ${glowMap[color] || 'rgba(102,126,234,0.55)'}`,
      }
    }}
  >
    <CardContent sx={{ p: '24px !important' }}>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography
            sx={{
              color: 'rgba(255,255,255,0.85)',
              fontSize: '0.78rem',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              mb: 0.5
            }}
          >
            {title}
          </Typography>
          <Typography
            sx={{
              color: '#fff',
              fontSize: '2.4rem',
              fontWeight: 800,
              lineHeight: 1.1,
              textShadow: '0 2px 8px rgba(0,0,0,0.18)'
            }}
          >
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            background: 'rgba(255,255,255,0.22)',
            backdropFilter: 'blur(8px)',
            borderRadius: '50%',
            width: 62,
            height: 62,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            flexShrink: 0,
          }}
        >
          {React.cloneElement(icon, { sx: { fontSize: 32, color: '#fff', filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.2))' } })}
        </Box>
      </Box>
      <Box
        sx={{
          mt: 2,
          height: 4,
          borderRadius: 2,
          background: 'rgba(255,255,255,0.3)',
          overflow: 'hidden',
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            width: '65%',
            background: 'rgba(255,255,255,0.8)',
            borderRadius: 2,
          }
        }}
      />
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const [questions, setQuestions] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [users, setUsers] = useState([]);
  const [participations, setParticipations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [questionData, quizData, usersSnapshot, participationsSnapshot] = await Promise.all([
          getQuestions(),
          getQuizzes(),
          getDocs(collection(db, 'kullanici')),
          getDocs(collection(db, 'yarisma_katilim'))
        ]);

        setQuestions(questionData);
        setQuizzes(quizData);
        setUsers(usersSnapshot.docs.map((userDoc) => ({ id: userDoc.id, ...userDoc.data() })));
        setParticipations(
          participationsSnapshot.docs.map((participationDoc) => ({
            id: participationDoc.id,
            ...participationDoc.data()
          }))
        );
      } catch (error) {
        console.error('İstatistikler yüklenirken hata:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const quizzesById = useMemo(() => {
    return quizzes.reduce((acc, quiz) => {
      acc[quiz.id] = quiz;
      return acc;
    }, {});
  }, [quizzes]);

  const stats = useMemo(() => {
    const activeQuizzes = quizzes.filter((quiz) => quiz.durum === 'aktif').length;

    const totalEarnedPoints = participations.reduce(
      (sum, participation) => sum + findFirstNumericField(participation, SCORE_FIELDS),
      0
    );

    return {
      totalQuestions: questions.length,
      totalQuizzes: quizzes.length,
      activeQuizzes,
      totalUsers: users.length,
      totalParticipations: participations.length,
      totalEarnedPoints,
      averageParticipationScore:
        participations.length > 0
          ? Number((totalEarnedPoints / participations.length).toFixed(1))
          : 0
    };
  }, [questions, quizzes, users, participations]);

  const userStats = useMemo(() => {
    const usersById = users.reduce((acc, user) => {
      acc[user.id] = user;
      return acc;
    }, {});

    const aggregated = {};

    users.forEach((user) => {
      aggregated[user.id] = {
        userId: user.id,
        name: user.ad_soyad || user.ad || 'Bilinmeyen Kullanıcı',
        email: user.email || '-',
        totalScore: 0,
        quizCount: 0,
        correctCount: 0,
        wrongCount: 0,
        bestScore: 0,
        quizzes: new Set()
      };
    });

    participations.forEach((participation) => {
      if (!participation.kullanici_id) {
        return;
      }

      const key = participation.kullanici_id;
      if (!aggregated[key]) {
        aggregated[key] = {
          userId: key,
          name: usersById[key]?.ad_soyad || usersById[key]?.ad || 'Bilinmeyen Kullanıcı',
          email: usersById[key]?.email || '-',
          totalScore: 0,
          quizCount: 0,
          correctCount: 0,
          wrongCount: 0,
          bestScore: 0,
          quizzes: new Set()
        };
      }

      const current = aggregated[key];
      const score = findFirstNumericField(participation, SCORE_FIELDS);
      const correctCount = findFirstNumericField(participation, CORRECT_FIELDS);
      const wrongCount = findFirstNumericField(participation, WRONG_FIELDS);

      current.totalScore += score;
      current.quizCount += 1;
      current.correctCount += correctCount;
      current.wrongCount += wrongCount;
      current.bestScore = Math.max(current.bestScore, score);

      if (participation.yarisma_id) {
        current.quizzes.add(participation.yarisma_id);
      }
    });

    return Object.values(aggregated)
      .map((user) => ({
        ...user,
        averageScore: user.quizCount > 0 ? Number((user.totalScore / user.quizCount).toFixed(1)) : 0,
        quizLabels: Array.from(user.quizzes).map((quizId) => getQuizLabel(quizzesById[quizId]))
      }))
      .sort((a, b) => {
        if (b.totalScore !== a.totalScore) {
          return b.totalScore - a.totalScore;
        }

        return a.name.localeCompare(b.name, 'tr');
      });
  }, [users, participations, quizzesById]);

  const quizStats = useMemo(() => {
    const aggregated = {};

    participations.forEach((participation) => {
      if (!participation.yarisma_id) {
        return;
      }

      const key = participation.yarisma_id;
      if (!aggregated[key]) {
        aggregated[key] = {
          quizId: key,
          quizName: getQuizLabel(quizzesById[key]),
          participationCount: 0,
          participantIds: new Set(),
          totalScore: 0,
          totalCorrect: 0,
          totalWrong: 0
        };
      }

      const current = aggregated[key];
      current.participationCount += 1;
      current.totalScore += findFirstNumericField(participation, SCORE_FIELDS);
      current.totalCorrect += findFirstNumericField(participation, CORRECT_FIELDS);
      current.totalWrong += findFirstNumericField(participation, WRONG_FIELDS);

      if (participation.kullanici_id) {
        current.participantIds.add(participation.kullanici_id);
      }
    });

    return Object.values(aggregated)
      .map((quiz) => ({
        ...quiz,
        uniqueParticipantCount: quiz.participantIds.size,
        averageScore:
          quiz.participationCount > 0
            ? Number((quiz.totalScore / quiz.participationCount).toFixed(1))
            : 0,
        averageCorrect:
          quiz.participationCount > 0
            ? Number((quiz.totalCorrect / quiz.participationCount).toFixed(1))
            : 0
      }))
      .sort((a, b) => b.totalScore - a.totalScore);
  }, [participations, quizzesById]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 1 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 800 }}>
          Dashboard
        </Typography>
        <Typography variant="body1" color="textSecondary" paragraph>
          Bilgi Arena Admin Paneline hoş geldiniz
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Toplam Soru"
            value={stats.totalQuestions}
            icon={<QuestionIcon sx={{ fontSize: 32, color: 'primary.main' }} />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Toplam Quiz"
            value={stats.totalQuizzes}
            icon={<QuizIcon sx={{ fontSize: 32, color: 'secondary.main' }} />}
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Aktif Quiz"
            value={stats.activeQuizzes}
            icon={<TrophyIcon sx={{ fontSize: 32, color: 'success.main' }} />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Toplam Kullanıcı"
            value={stats.totalUsers}
            icon={<PeopleIcon sx={{ fontSize: 32, color: 'warning.main' }} />}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Toplam Katılım"
            value={stats.totalParticipations}
            icon={<LeaderboardIcon sx={{ fontSize: 32, color: 'info.main' }} />}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Kazanılan Toplam Puan"
            value={stats.totalEarnedPoints}
            icon={<TrendingUpIcon sx={{ fontSize: 32, color: 'error.main' }} />}
            color="error"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Katılım Başına Ortalama"
            value={stats.averageParticipationScore}
            icon={<StarIcon sx={{ fontSize: 32, color: 'success.main' }} />}
            color="success"
          />
        </Grid>
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Kullanıcı İstatistikleri (Tam Liste)
        </Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Sıra</TableCell>
                <TableCell>Kullanıcı</TableCell>
                <TableCell>Email</TableCell>
                <TableCell align="right">Toplam Puan</TableCell>
                <TableCell align="right">Quiz Sayısı</TableCell>
                <TableCell align="right">Ortalama Puan</TableCell>
                <TableCell align="right">En Yüksek Puan</TableCell>
                <TableCell align="right">Doğru</TableCell>
                <TableCell align="right">Yanlış</TableCell>
                <TableCell>Katıldığı Quizler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {userStats.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center">
                    <Typography variant="body2" color="text.secondary">
                      Kullanıcı istatistiği için henüz katılım verisi yok.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                userStats.map((user, index) => (
                  <TableRow key={user.userId} hover>
                    <TableCell>
                      <Chip
                        size="small"
                        color={index < 3 ? 'primary' : 'default'}
                        label={index + 1}
                      />
                    </TableCell>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell align="right">
                      <Typography fontWeight="bold">{user.totalScore}</Typography>
                    </TableCell>
                    <TableCell align="right">{user.quizCount}</TableCell>
                    <TableCell align="right">{user.averageScore}</TableCell>
                    <TableCell align="right">{user.bestScore}</TableCell>
                    <TableCell align="right">
                      <Chip size="small" color="success" label={user.correctCount} />
                    </TableCell>
                    <TableCell align="right">
                      <Chip size="small" color="error" label={user.wrongCount} />
                    </TableCell>
                    <TableCell>
                      {user.quizLabels.length > 0 ? user.quizLabels.join(', ') : '-'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Quiz Bazlı Performans
        </Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Quiz</TableCell>
                <TableCell align="right">Katılım</TableCell>
                <TableCell align="right">Tekil Kullanıcı</TableCell>
                <TableCell align="right">Toplam Puan</TableCell>
                <TableCell align="right">Ortalama Puan</TableCell>
                <TableCell align="right">Ortalama Doğru</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {quizStats.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography variant="body2" color="text.secondary">
                      Seçilen filtrede quiz verisi bulunamadı.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                quizStats.map((quiz) => (
                  <TableRow key={quiz.quizId} hover>
                    <TableCell>{quiz.quizName}</TableCell>
                    <TableCell align="right">{quiz.participationCount}</TableCell>
                    <TableCell align="right">{quiz.uniqueParticipantCount}</TableCell>
                    <TableCell align="right">
                      <Typography fontWeight="bold">{quiz.totalScore}</Typography>
                    </TableCell>
                    <TableCell align="right">{quiz.averageScore}</TableCell>
                    <TableCell align="right">{quiz.averageCorrect}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default Dashboard;
