import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import { getConfig, updateConfig } from '../../services/configService';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [adminEmails, setAdminEmails] = useState([]);
  
  const [config, setConfig] = useState({
    kolay_puan: 5,
    orta_puan: 10,
    zor_puan: 20
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [configData, adminSnapshot] = await Promise.all([
        getConfig(),
        getDocs(collection(db, 'admin'))
      ]);

      setConfig(configData);
      
      const emails = adminSnapshot.docs.map(doc => doc.data().email);
      setAdminEmails(emails);
    } catch (err) {
      setError('Ayarlar yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: parseInt(value) || 0
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      await updateConfig(config);
      setSuccess('Ayarlar başarıyla kaydedildi');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Ayarlar kaydedilirken hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Ayarlar
      </Typography>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" onClose={() => setSuccess('')} sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Puan Ayarları
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Her zorluk seviyesi için varsayılan puan değerlerini ayarlayın
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Kolay Puan"
                  name="kolay_puan"
                  type="number"
                  value={config.kolay_puan}
                  onChange={handleChange}
                  inputProps={{ min: 1 }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Orta Puan"
                  name="orta_puan"
                  type="number"
                  value={config.orta_puan}
                  onChange={handleChange}
                  inputProps={{ min: 1 }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Zor Puan"
                  name="zor_puan"
                  type="number"
                  value={config.zor_puan}
                  onChange={handleChange}
                  inputProps={{ min: 1 }}
                />
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSave}
                  disabled={saving}
                  fullWidth
                >
                  {saving ? 'Kaydediliyor...' : 'Ayarları Kaydet'}
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Admin Kullanıcılar
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Sistemde kayıtlı admin email adresleri
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {adminEmails.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Henüz admin email eklenmemiş
              </Typography>
            ) : (
              <List>
                {adminEmails.map((email, index) => (
                  <ListItem key={index}>
                    <ListItemText primary={email} />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
