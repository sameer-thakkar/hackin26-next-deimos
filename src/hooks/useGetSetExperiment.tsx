import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import Cookies from 'js-cookie';
import {
	setExperimentsData,
	setExperimentsLoading,
} from 'src/actions/experiments';

import { sendCoralogixLog } from 'Utils/coralogix/log';

import type { EXPERIMENT_VARIANTS } from 'Reducers/experiments';

const EXPERIMENT_GROUP_COOKIE_KEY_PREFIX = 'statsig_';

export const getAndSetExperiment = ({
	docCookies,
	dispatch,
}: {
	docCookies: any;
	dispatch: any;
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
	}
};

export const useGetAndSetExperiments = () => {
	const dispatch = useDispatch();

	useEffect(() => {
		try {
			getAndSetExperiment({ docCookies: Cookies.get() || {}, dispatch });
		} catch (error) {
			sendCoralogixLog({
				title: 'Error extracting experiments:',
				metaData: error,
				severity: 'ERROR',
			});
		}
	}, [dispatch]);
};
