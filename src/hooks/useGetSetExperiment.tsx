import { useEffect } from 'react';
import Cookies from 'js-cookie';
import {
	setExperimentsData,
	setExperimentsLoading,
	setIsClientSideExperimentResolutionPending,
} from 'src/actions/experiments';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { sendCoralogixLog } from 'Utils/coralogix/log';

import type { EXPERIMENT_VARIANTS } from 'Reducers/experiments';

export const EXPERIMENT_GROUP_COOKIE_KEY_PREFIX = 'statsig_';

const getAndSetExperimentFromCookies = ({
	docCookies,
	dispatch,
}: {
	docCookies: any;
	dispatch?: any;
}) => {
	try {
		const expGroupCookies = Object.keys(docCookies).filter((key: string) =>
			key.startsWith(EXPERIMENT_GROUP_COOKIE_KEY_PREFIX),
		);
		const expGroup: Record<string, EXPERIMENT_VARIANTS> =
			expGroupCookies.reduce(
				(acc: Record<string, string>, key: string) => {
					acc[key.replace(EXPERIMENT_GROUP_COOKIE_KEY_PREFIX, '')] =
						docCookies[key] || '';
					return acc;
				},
				{},
			) as Record<string, EXPERIMENT_VARIANTS>;

		sendCoralogixLog({
			title: 'Experiments:',
			metaData: expGroup,
			severity: 'INFO',
		});

		dispatch(
			setExperimentsData({
				experiments: expGroup,
			}),
		);
		return expGroup;
	} catch (e: unknown) {
		sendCoralogixLog({
			title: 'Error extracting experiments:',
			metaData: e,
			severity: 'ERROR',
		});
		dispatch(setExperimentsLoading(false));
	} finally {
		dispatch(setIsClientSideExperimentResolutionPending(false));
	}
};

export const useGetAndSetExperiments = () => {
	const dispatch = useAppDispatch();

	useEffect(() => {
		try {
			getAndSetExperimentFromCookies({
				docCookies: Cookies.get() || {},
				dispatch,
			});
		} catch (error) {
			sendCoralogixLog({
				title: 'Error extracting experiments:',
				metaData: error,
				severity: 'ERROR',
			});
		}
	}, [dispatch]);
};

/**
 * Server-side util: reads experiments from request headers.
 * Expected header: `X-Exp-Group` containing a stringified JSON of experiment→variant map.
 * Dispatches to the experiment store and returns the parsed map.
 */
export const getAndSetExperimentsFromHeaders = ({
	headers,
	dispatch,
}: {
	headers?: Record<string, unknown> | null;
	dispatch?: any;
}): Record<string, EXPERIMENT_VARIANTS> => {
	try {
		if (!headers) {
			dispatch && dispatch(setExperimentsLoading(false));
			return {};
		}

		const rawHeader = headers['X-Exp-Group'] || headers['x-exp-group'];

		if (!rawHeader) {
			dispatch(setExperimentsLoading(false));
			return {};
		}

		const value = Array.isArray(rawHeader)
			? rawHeader[0]
			: (rawHeader as string);
		if (!value || typeof value !== 'string') {
			dispatch(setExperimentsLoading(false));
			return {};
		}

		let decoded: string = value;
		try {
			decoded = decodeURIComponent(value);
		} catch (_) {
			// If not URI-encoded, proceed with raw value
		}

		let experiments: Record<string, EXPERIMENT_VARIANTS>;
		try {
			experiments = JSON.parse(decoded) as Record<
				string,
				EXPERIMENT_VARIANTS
			>;
		} catch (parseError) {
			sendCoralogixLog({
				title: 'Error parsing X-Exp-Group header JSON:',
				metaData: { value: decoded, error: parseError },
				severity: 'ERROR',
			});
			dispatch(setExperimentsLoading(false));
			return {};
		}

		sendCoralogixLog({
			title: 'SSR Experiments (header):',
			metaData: experiments,
			severity: 'INFO',
		});

		dispatch(
			setExperimentsData({
				experiments,
			}),
		);

		return experiments;
	} catch (e: unknown) {
		sendCoralogixLog({
			title: 'Error extracting SSR experiments from headers:',
			metaData: e,
			severity: 'ERROR',
		});
		dispatch(setExperimentsLoading(false));
		return {};
	}
};
