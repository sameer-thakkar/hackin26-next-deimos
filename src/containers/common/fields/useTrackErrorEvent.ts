import { useEffect } from 'react';

import { trackEvent } from 'Utils/analytics';

export const useTrackErrorEvent = ({
	error,
	showErrorMessage = true,
	title,
	value,
}: {
	error: unknown;
	showErrorMessage?: boolean;
	title: string;
	value?: any;
}) => {
	useEffect(() => {
		if (error && showErrorMessage) {
			trackEvent({
				eventName: 'Field Error Viewed',
				'Error Viewed': !!error,
				'Error Message': error || 'None',
				'Field Name': title,
				'Field Value': value,
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [error, showErrorMessage, value]);
};
