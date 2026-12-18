/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pozwala otwierać dev server z telefonu / innego komputera w sieci lokalnej
  allowedDevOrigins: ["192.168.12.101", "192.168.*.*"],
};
export default nextConfig;
