import Papa from 'papaparse';
import { getQuestions, addQuestion } from './questionService';

export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      complete: (results) => {
        resolve(results.data);
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};

export const exportQuestions = async () => {
  try {
    const questions = await getQuestions();
    
    const csvData = questions.map(q => ({
      'icerik': q.icerik || '',
      'secenek_a': q.secenek_a || '',
      'secenek_b': q.secenek_b || '',
      'secenek_c': q.secenek_c || '',
      'secenek_d': q.secenek_d || '',
      'dogru_cevap': q.dogru_cevap || '',
      'kategori_id': q.kategori_id || '',
      'zorluk': q.zorluk || '',
      'puan': q.puan || ''
    }));

    const csv = Papa.unparse(csvData);
    return csv;
  } catch (error) {
    console.error('CSV export hatası:', error);
    throw error;
  }
};

export const importQuestions = async (csvData) => {
  try {
    const questions = parseCSV(csvData);
    let successCount = 0;
    let errorCount = 0;

    for (const question of questions) {
      try {
        if (!question.icerik || !question.secenek_a || !question.secenek_b || 
            !question.secenek_c || !question.secenek_d || !question.dogru_cevap) {
          errorCount++;
          continue;
        }

        await addQuestion({
          icerik: question.icerik,
          secenek_a: question.secenek_a,
          secenek_b: question.secenek_b,
          secenek_c: question.secenek_c,
          secenek_d: question.secenek_d,
          dogru_cevap: question.dogru_cevap,
          kategori_id: question.kategori_id || '',
          zorluk: question.zorluk || 'Kolay',
          puan: parseInt(question.puan) || 5
        });
        
        successCount++;
      } catch (error) {
        errorCount++;
        console.error('Soru import hatası:', error);
      }
    }

    return { successCount, errorCount };
  } catch (error) {
    console.error('Import hatası:', error);
    throw error;
  }
};

export const exportQuestionsJSON = async () => {
  try {
    const questions = await getQuestions();
    return JSON.stringify(questions, null, 2);
  } catch (error) {
    console.error('JSON export hatası:', error);
    throw error;
  }
};

export const importQuestionsJSON = async (jsonData) => {
  try {
    const questions = JSON.parse(jsonData);
    let successCount = 0;
    let errorCount = 0;

    for (const question of questions) {
      try {
        await addQuestion(question);
        successCount++;
      } catch (error) {
        errorCount++;
        console.error('Soru import hatası:', error);
      }
    }

    return { successCount, errorCount };
  } catch (error) {
    console.error('Import hatası:', error);
    throw error;
  }
};

