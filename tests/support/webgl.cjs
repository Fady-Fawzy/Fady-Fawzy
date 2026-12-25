// The 3D suites use the real graphics card on Windows. Set WEBGL_SOFTWARE=1, or run elsewhere, to draw on the CPU.
const software = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const hardware = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'];
module.exports = { software, webgl: process.platform === 'win32' && !process.env.WEBGL_SOFTWARE ? hardware : software };
