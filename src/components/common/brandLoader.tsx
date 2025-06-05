import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import PageLoader from 'Components/common/pageLoader';
import { SvgLoader } from 'Components/common/svgPageLoader';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { checkIfWhitelabelledHost, isWhitelabel } from 'Utils/hostUtils';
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
	const host = useSelector(state => getHost(state));
	const { hsid, isWhiteLableHost } = useSelector(state => ({
		hsid: getSandboxID(state),
		isWhiteLableHost: isWhitelabel({ host }),
	}));
	const isExperimentWhitelabelledHost = checkIfWhitelabelledHost(host);

	const showHOInLoader = useMemo(() => {
		const isDesktop = PlatformUtils.isDesktop();
		if (
			!hsid ||
			hsid === HSID_DEFAULT_VALUE ||
			isDesktop ||
			!isWhiteLableHost
		)
			return false;

		if (isExperimentWhitelabelledHost) {
			return false;
		}

		const isTracked =
			typeof window !== 'undefined'
				? (window as any)['__is_loader_experiment_tracked']
				: false;
		if (typeof window !== 'undefined') {
			(window as any)['__is_loader_experiment_tracked'] = true;
		}
		return (
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.BRAND_LOADER_EXP,
				hsid,
				Boolean(isTracked),
			) === VARIANTS.TREATMENT
		);
	}, [hsid, isWhiteLableHost]);

	if (isLoading && showHOInLoader) return <SvgLoader />;

	if (isLoading && !showHOInLoader) return <PageLoader />;

	return children;
};
