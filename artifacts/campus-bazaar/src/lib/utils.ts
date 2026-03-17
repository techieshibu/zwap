import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | string | undefined) {
  if (amount === undefined) return "$0.00";
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(numericAmount);
}

export function getImageUrl(url: string | null | undefined) {
  if (!url) return "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&q=80"; // Fallback generic texture
  if (url.startsWith('http')) return url;
  return url; // Assuming backend returns full relative path or full URL
}
