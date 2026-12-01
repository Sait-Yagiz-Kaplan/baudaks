const adminUser = process.env.ADMIN_USER?.trim();
const adminPassword = process.env.ADMIN_PASS?.trim();

if (!adminUser || !adminPassword || adminPassword.length < 15) {
  console.error('CMS requires ADMIN_USER and an ADMIN_PASS of at least 15 characters.');
  process.exitCode = 1;
} else {
  process.env.ADMIN_USER = adminUser;
  process.env.ADMIN_PASS = adminPassword;
  await import('./server.js');
}
