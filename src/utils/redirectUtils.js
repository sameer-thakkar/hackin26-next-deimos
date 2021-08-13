import Router from 'next/router';

const redirectTo = (res, destination, code = 302) => {
	if (res) {
		res.writeHead(code, { Location: destination });
		res.end();
		return null;
	} else {
		Router.push(destination);
	}
};

export { redirectTo };
