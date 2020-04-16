import Router from 'next/router';

const redirectTo = (res, destination) => {
	if (res) {
		res.writeHead(302, { Location: destination });
		res.end();
	} else {
		Router.push(destination);
	}
};

export { redirectTo };
