import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import PageLoader from 'Components/common/pageLoader';
import { SvgLoader } from 'Components/common/svgPageLoader';

import { checkIfWhitelabelledHost, isWhitelabel } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getHost, getSandboxID } from 'Utils/stateUtils';

import { HSID_DEFAULT_VALUE } from 'Constants/constants';

export const BrandLoader = ({
	isLoading,
	children,
}: {
	isLoading: boolean;
	showClosing?: boolean;
	children?: React.ReactNode;
}) => {
	const host = useSelector(state => getHost(state));
	const { hsid, isWhiteLableHost } = useSelector(state => ({
		hsid: getSandboxID(state),
		isWhiteLableHost: isWhitelabel({ host }),
	}));
	const isExperimentWhitelabelledHost = checkIfWhitelabelledHost(host);

	const showHOInLoader = useMemo(() => {
		const isDesktop = PlatformUtils.isDesktop();
		if (!hsid || hsid === HSID_DEFAULT_VALUE || isDesktop) return false;

		if (isExperimentWhitelabelledHost || !isWhiteLableHost) {
			return false;
		}

		return true;
	}, [hsid, isWhiteLableHost]);

	if (isLoading && showHOInLoader) return <SvgLoader />;

	if (isLoading && !showHOInLoader) return <PageLoader />;

	return children;
};
