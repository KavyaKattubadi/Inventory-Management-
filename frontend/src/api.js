import axios from 'axios';

const api = axios.create({
    // IMPORTANT: Change this to your live deployed Backend URL (e.g., https://my-inventory-api.railway.app)
    baseURL: 'http://localhost:3001/api', 
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;