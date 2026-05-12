import type { TIntlAdapter } from 'I18n/types';

import {
	DEFAULT_REQUEST_TIMEOUT,
	DEFAULT_UNKNOWN_ERROR,
} from 'Constants/response';

import { isOnDemandEnv } from './envUtils';

type TFetchMessageKey = 'UNKNOWN_ERROR' | 'REQUEST_TIMEOUT_TRY_AGAIN';

type TResponseErrorPayload = {
	code?: string | null;
	localisedMessage?: string;
	message?: string;
	metadata?: unknown;
	title?: string;
};

type TResponseWithErrorPayload = {
	error?: TResponseErrorPayload;
};

type TResolvableResponse = {
	json?: () => Promise<unknown>;
	ok: boolean;
	status: number;
	url: string;
};

type TResolvedResponseError = Error & {
	code?: string | null;
	localisedMessage?: string;
	metadata?: unknown;
	status?: number;
	title?: string;
	url?: string;
};

type TMakeErrorArgs = TResponseErrorPayload & {
	intl?: TIntlAdapter;
	response: TResolvableResponse;
};

const getFetchMessage = (
	intl: TIntlAdapter | undefined,
	key: TFetchMessageKey,
) => {
	if (key === 'REQUEST_TIMEOUT_TRY_AGAIN') {
		return intl?.t('REQUEST_TIMEOUT_TRY_AGAIN') ?? DEFAULT_REQUEST_TIMEOUT;
	}

	return intl?.t('UNKNOWN_ERROR') ?? DEFAULT_UNKNOWN_ERROR;
};

const makeError = ({
	response,
	message,
	code = null,
	title,
	localisedMessage,
	metadata,
	intl,
}: TMakeErrorArgs): TResolvedResponseError => {
	const errorMessage =
		localisedMessage ||
		message ||
		title ||
		getFetchMessage(intl, 'UNKNOWN_ERROR');
	const error = new Error(errorMessage) as TResolvedResponseError;
	error.url = response.url;
	error.status = response.status;
	error.code = code || `STATUS-${response.status}`;
	error.localisedMessage = localisedMessage;
	error.title = title;
	error.metadata = metadata;
	return error;
};

const getResponseJson = async (
	response: TResolvableResponse,
): Promise<TResponseWithErrorPayload | null> => {
	try {
		return (await response.json?.()) as TResponseWithErrorPayload;
	} catch {
		return null;
	}
};

const getNonHeadoutErrorMessage = async (
	response: TResolvableResponse,
	intl?: TIntlAdapter,
) => {
	const json = await getResponseJson(response);
	return (
		json?.error?.localisedMessage ||
		json?.error?.message ||
		getFetchMessage(intl, 'UNKNOWN_ERROR')
	);
};

const isHeadoutResponse = (response: TResolvableResponse) => {
	const rootDomain = process.env.NEXT_PUBLIC_HEADOUT_ROOT_DOMAIN;
	return Boolean(rootDomain && response.url.includes(rootDomain));
};

const resolveResponse = async <TResponse extends TResolvableResponse>(
	response: TResponse,
	intl?: TIntlAdapter,
): Promise<TResponse> => {
	const { status } = response;
	if (response.ok) {
		return response;
	}
	if (
		isHeadoutResponse(response) ||
		response.url.includes('book.') ||
		isOnDemandEnv()
	) {
		if (status === 404) {
			throw makeError({ response, message: 'Not Found' });
		} else if (status === 504) {
			throw makeError({
				response,
				message: getFetchMessage(intl, 'REQUEST_TIMEOUT_TRY_AGAIN'),
				intl,
			});
		}
		const errJson = await getResponseJson(response);
		if (!errJson) {
			throw makeError({
				response,
				message: getFetchMessage(intl, 'UNKNOWN_ERROR'),
				intl,
			});
		}
		throw makeError({ response, ...errJson.error, intl });
	}

	const message = await getNonHeadoutErrorMessage(response, intl);

	throw makeError({ response, message, intl });
};

export default resolveResponse;
