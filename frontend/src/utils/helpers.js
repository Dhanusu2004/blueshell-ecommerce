export const getProductImage = (product) => {
  const image = product && product.image ? product.image : '/images/placeholder.svg';
  if (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('/images')) {
    return image;
  }
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  return `${base}/uploads${image}`;
};
