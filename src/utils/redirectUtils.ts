import Router from 'next/router';

const redirectTo = (res: any, destination: any, code = 302) => {
	if (res) {
		res.statusCode = code;

		if (code === 302) {
			res.setHeader(
				'Cache-Control',
				'private, no-cache, no-store, must-revalidate',
			);
			res.setHeader('Pragma', 'no-cache');
			res.setHeader('Expires', '0');
		}
		res.setHeader('Location', destination);
		res.end();
		return {};
	} else {
		Router.push(destination);
	}
};

export { redirectTo };
