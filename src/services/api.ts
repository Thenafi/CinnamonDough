import type { APIResponse, QuestionnaireResponse } from '../types'

const API_BASE_URL = 'https://select-stays-chatbot-v02.appspot.com'
const API_KEY = 'biUdFBzFi5MDscRDSdO9TgLCmqXbXQCDbZLwQtVPLzixfnEWpw'

class ApiService {
    private getAuthToken(): string | null {
        return localStorage.getItem('hostbuddy_token')
    }

    private setAuthToken(token: string): void {
        localStorage.setItem('hostbuddy_token', token)
    }

    private removeAuthToken(): void {
        localStorage.removeItem('hostbuddy_token')
    }

    async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
        const token = this.getAuthToken()

        if (!token) {
            throw new Error('No authentication token found')
        }

        const headers = {
            'accept': 'application/json, text/plain, */*',
            'accept-language': 'en-US,en;q=0.9',
            'authorization': `Bearer ${token}`,
            'dnt': '1',
            'origin': 'https://www.hostbuddy.ai',
            'priority': 'u=1, i',
            'referer': 'https://www.hostbuddy.ai/',
            'sec-ch-ua': '"Chromium";v="140", "Not=A?Brand";v="24", "Google Chrome";v="140"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-platform': '"Windows"',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'cross-site',
            'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
            'x-api-key': API_KEY,
            ...options.headers,
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers,
        })

        if (response.status === 401) {
            this.removeAuthToken()
            throw new Error('Authentication failed. Please log in again.')
        }

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
        }

        return response.json()
    }

    async getUserData(): Promise<APIResponse> {
        return this.makeRequest('/get_user_data')
    }

    async getPropertyQuestionnaire(propertyId: string): Promise<QuestionnaireResponse> {
        const encodedPropertyId = encodeURIComponent(propertyId)
        return this.makeRequest(`/properties/${encodedPropertyId}/get_questionnaire`)
    }

    isAuthenticated(): boolean {
        return !!this.getAuthToken()
    }

    login(token: string): void {
        this.setAuthToken(token)
    }

    logout(): void {
        this.removeAuthToken()
    }
}

export const apiService = new ApiService()
