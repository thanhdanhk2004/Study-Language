import axios from "axios"
import { Cookies } from "react-cookie"


const API_BASE_URL = process.env.NEXT_PUBLIC_API_BACKEND_URL



const cookies = new Cookies()

export const endpoints = {
    'register': `${API_BASE_URL}/auth/register`,
    'login': `${API_BASE_URL}/auth/login`,
    'getProfile': `${API_BASE_URL}/profile`,
    'updateProfile': `${API_BASE_URL}/profile`,
}

export const authApis = () => {
    return axios.create({
        baseURL: API_BASE_URL,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${cookies.get('access_token')}`
        }
    })
}

