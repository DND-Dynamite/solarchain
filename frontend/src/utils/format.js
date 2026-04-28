export const formatAddress = (address) => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatEther = (value) => {
  if (!value) return "0";
  return Number(value).toFixed(4);
};

export const formatDate = (timestamp) => {
  if (!timestamp) return "";
  return new Date(Number(timestamp) * 1000).toLocaleString();
};
