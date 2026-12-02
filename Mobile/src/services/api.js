import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { io } from 'socket.io-client';

const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  if (Platform.OS === 'web') {
    return 'http://localhost:3000';
  }

  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host) {
    return `http://${host}:3000`;
  }

  return Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://192.168.1.70:3000';
};

export const API_URL = getBaseUrl();

export async function getLeads() {
  const response = await fetch(`${API_URL}/api/leads`);

  if (!response.ok) {
    throw new Error(`Failed to fetch leads (${response.status})`);
  }

  return response.json();
}

export function connectSocket() {
  return io(API_URL, {
    transports: ['websocket', 'polling'],
  });
}

export async function createLead(lead) {
  const response = await fetch(`${API_URL}/api/leads`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(lead),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `Failed to save lead (${response.status})`);
  }

  return data;
}

export async function simulateTestLead() {
  const response = await fetch(`${API_URL}/api/leads/test-lead`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to simulate lead (${response.status})`);
  }

  return response.json();
}
