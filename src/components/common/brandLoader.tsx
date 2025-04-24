import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import PageLoader from 'Components/common/pageLoader';
import { SvgLoader } from 'Components/common/svgPageLoader';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { isWhitelabel } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getHost, getPageLoaderCount, getSandboxID } from 'Utils/stateUtils';

import { hidePageLoader, showPageLoader } from 'Actions/page';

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
	const dispatch = useDispatch();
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
			!isWhiteLableHost
		)
			return false;
		return (
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.BRAND_LOADER_EXP,
				hsid,
				true,
			) === VARIANTS.TREATMENT
		);
	}, [hsid, isWhiteLableHost]);

	useEffect(() => {
		if (!showHOInLoader) return;
		if (isLoading) {
			dispatch(showPageLoader());
		}
		return () => {
			if (showHOInLoader) {
				dispatch(hidePageLoader());
			}
		};
	}, [isLoading, showHOInLoader, dispatch]);

	if (isLoading && !showHOInLoader) return <PageLoader />;

	return children;
};

export const PageLoaderModal = ({
	localisedContent,
}: {
	localisedContent?: string;
}) => {
	const pageLoaderCount = useSelector(state => getPageLoaderCount(state));
	useBodyScrollLock(pageLoaderCount > 0);
	if (pageLoaderCount === 0) return null;
	return <SvgLoader localisedContent={localisedContent} />;
};
