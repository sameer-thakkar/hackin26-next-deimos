import { strings } from 'Constants/strings';

import { isOnDemandEnv, isServer } from './envUtils';

const REQUEST_TIMED_OUT = strings.REQUEST_TIMEOUT_TRY_AGAIN;

const makeError = ({
	response,
	message,
	code = null,
	title,
	localisedMessage,
	metadata,
}: any) => {
	const errorMessage =
		localisedMessage || message || title || strings.UNKNOWN_ERROR;
	const error = new Error(errorMessage);
	(error as any).url = response.url;
	(error as any).status = response.status;
	(error as any).code = code || `STATUS-${response.status}`;
	(error as any).localisedMessage = localisedMessage;
	(error as any).title = title;
	(error as any).metadata = metadata;
	return error;
};

const resolveResponse = (response: any) => {
	const { status } = response;
	if (response.ok) {
		return Promise.resolve(response);
	}
	if (
		isServer() ||
		response.url.includes(process.env.NEXT_PUBLIC_HEADOUT_ROOT_DOMAIN) ||
		response.url.includes('book.') ||
		isOnDemandEnv()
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
				Promise.reject(
					makeError({
						response,
						message: strings.UNKNOWN_ERROR,
					}),
				),
			)
			.then((errJson: any) => {
				const { error } = errJson;
				return Promise.reject(makeError({ response, ...error }));
			});
	}

	let message: string = strings.UNKNOWN_ERROR;
	response
		.json()
		.then((json: any) => {
			if (typeof json === 'object' && json !== null && 'error' in json) {
				message =
					(json.error?.localisedMessage as string) ||
					(json.error?.message as string);
			}
		})
		.catch(() => {
			message = strings.UNKNOWN_ERROR;
		});

	return Promise.reject(makeError({ response, message: message }));
};

export default resolveResponse;
