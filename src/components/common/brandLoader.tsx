import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import PageLoader from 'Components/common/pageLoader';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { isWhitelabel } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getHost, getSandboxID } from 'Utils/stateUtils';

import { HSID_DEFAULT_VALUE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

export const BrandLoader = ({
	isLoading,
	children,
}: {
	isLoading: boolean;
	showClosing?: boolean;
	children?: React.ReactNode;
}) => {
	const { hsid, isWhiteLableHost } = useSelector(state => ({
		hsid: getSandboxID(state),
		isWhiteLableHost: isWhitelabel({ host: getHost(state) }),
	}));

	const showHOInLoader = useMemo(() => {
		const isDesktop = PlatformUtils.isDesktop();
		if (
			!hsid ||
			hsid === HSID_DEFAULT_VALUE ||
			isDesktop ||
			isWhiteLableHost
		)
			return false;
		return (
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.BRAND_LOADER_EXP,
				hsid,
				true,
			) === VARIANTS.TREATMENT
		);
	}, [hsid]);

	if (isLoading) return <PageLoader showBouncingLoader={!showHOInLoader} />;

	return children;
};
