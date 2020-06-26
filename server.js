const express = require('express');
const next = require('next');

const port = parseInt(process.env.PORT, 10) || 3000;
const dev = process.env.NODE_ENV === 'development';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
	const server = express();

	// Embed Redirects
	server.get('/top-tourist-destinations-table', (req, res) => {
		res.redirect(
			301,
			'https://airtable.com/embed/shre7qZ3jdTXcHIzq?backgroundColor=gray&viewControls=on',
		);
	});

	server.get('/attractions-tracker-table', (req, res) => {
		if (req.query.mobile === '1') {
			res.redirect(
				301,
				'https://airtable.com/embed/shraqmmKupJPPesvY?backgroundColor=gray&viewControls=on',
			);
		}
		res.redirect(
			301,
			'https://airtable.com/embed/shrxPunRNi4o7WOoD?backgroundColor=gray&viewControls=on',
		);
	});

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

	server.get(/\/post-covid19-travelling-to-(.*)/, (req, res) => {
		app.render(req, res, `/post-covid19-travelling-to-country`, {
			...req.query,
			country: req.params['0'],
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
