// Backend environment configuration
const LOCAL_IP = '172.29.192.1';
const PORT = process.env.PORT || 3000;

export const API_URL = `http://${LOCAL_IP}:${PORT}`; 