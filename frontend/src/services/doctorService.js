// doctorService: doctor-related API calls.
import api from './api';

// GET /doctors — returns { success, count, doctors: [...] }
const getDoctors = async () => {
  const data = await api.get('/doctors');
  return data; // { success, count, doctors }
};

export default { getDoctors };
