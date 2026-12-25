export const formatPrice = (value: string) => `₹${Number(value).toLocaleString('en-IN')}`;
