'use strict'

const API_BASE = window.location.origin + '/api'

async function apiFetch(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  const json = await res.json()
  if (!json.success) throw new Error(json.error || 'Request failed')
  return json.data
}

function showError(message) {
  const banner = document.getElementById('error-banner')
  if (!banner) return
  banner.textContent = message
  banner.style.display = 'block'
}

function hideError() {
  const banner = document.getElementById('error-banner')
  if (banner) banner.style.display = 'none'
}

function showLoading() {
  const el = document.getElementById('loading')
  if (el) el.style.display = 'block'
}

function hideLoading() {
  const el = document.getElementById('loading')
  if (el) el.style.display = 'none'
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value || 0)
}

function formatDate(isoString) {
  if (!isoString) return '—'
  return new Date(isoString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

function createStatusBadge(status) {
  const label = status || 'unknown'
  return `<span class="badge badge-${label}">${label}</span>`
}

function createStageBadge(stage) {
  const label = stage || 'unknown'
  return `<span class="badge badge-${label}">${label}</span>`
}

// Mark active nav link based on current page
document.addEventListener('DOMContentLoaded', () => {
  const page = window.location.pathname.split('/').pop() || 'index.html'
  document.querySelectorAll('nav a').forEach(a => {
    const href = a.getAttribute('href')
    if (href === page || (page === '' && href === 'index.html')) {
      a.classList.add('active')
    }
  })
})
