export const UNKNOWN = 'An unknown error occurred';
const REQUEST_TIMED_OUT = 'Request took too long. Try again in some time.';

const makeError = ({ response, message, code = null, title }) => {
	const error = new Error(message);
	error.url = response.url;
	error.status = response.status;
	error.code = code || `STATUS-${response.status}`;
	error.message = message;
	error.title = title;
	return error;
};

const resolveResponse = response => {
	const { status } = response;
	if (response.ok) {
		return Promise.resolve(response);
	}
	if (
		response.url.indexOf(process.env.NEXT_PUBLIC_API_BASE_URL) === 0 ||
		response.url.indexOf(process.env.NEXT_PUBLIC_API_CDN_BASE_URL) === 0 ||
		response.url.includes('book.')
	) {
		if (status === 404) {
			return Promise.reject(
				makeError({ response, message: 'Not Found' }),
			);
		} else if (status === 504) {
			return Promise.reject(
				makeError({ response, message: REQUEST_TIMED_OUT }),
			);
		}
		return response
			.json()
			.catch(() =>
				Promise.reject(makeError({ response, message: UNKNOWN })),
			)
			.then(errJson => {
				const { error } = errJson;
				if (error && error.code.startsWith('CAL-')) {
					return Promise.reject(makeError({ response, ...error }));
				}
				return Promise.reject(
					makeError({ response, message: UNKNOWN }),
				);
			});
	}
	return Promise.reject(makeError({ response, message: UNKNOWN }));
};

export default resolveResponse;
