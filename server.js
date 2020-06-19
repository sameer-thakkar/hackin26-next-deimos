const express = require('express');
const next = require('next');

const port = parseInt(process.env.PORT, 10) || 3000;
const dev = process.env.NODE_ENV === 'development';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
	const server = express();

	// Redirects
	server.get('/help/attractions-tracker', (req, res) => {
		res.redirect(301, '/post-covid-19-tourist-attractions-reopening');
	});

	// Health Check
	server.all('/api/health-check', (req, res) => {
		res.status(200).json({
			status: 'Ok',
		});
	});

	server.all('*', (req, res) => {
		return handle(req, res);
	});

	server.listen(port, (err) => {
		if (err) throw err;
		//eslint-disable-next-line
		console.log(`> Ready on http://localhost:${port}`);
	});
});
