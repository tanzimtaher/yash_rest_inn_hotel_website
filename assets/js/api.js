// Simple API client for Yash Rest Inn frontend

const API_BASE_URL = (window.API_BASE_URL || 'http://localhost:8080');

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Request failed: ${res.status}`);
  }
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  return res.text();
}

export async function getRooms() {
  return apiRequest('/rooms');
}

export async function checkAvailability(params) {
  const q = new URLSearchParams(params).toString();
  return apiRequest(`/availability?${q}`);
}

export async function createBooking(payload) {
  return apiRequest('/bookings', { method: 'POST', body: JSON.stringify(payload) });
}

export async function createPayment(bookingId) {
  return apiRequest('/payments/create', { method: 'POST', body: JSON.stringify({ bookingId }) });
}

export async function getPaymentStatus(bookingId) {
  return apiRequest(`/payments/${bookingId}`);
}


