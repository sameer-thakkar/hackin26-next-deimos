'use client';

import { usePathname } from 'next/navigation';
import { useAtomValue } from 'jotai';

import { appAtom } from 'State/atoms/app';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';

import { BOOKING_FLOW_STAGE, PAGE_TYPE } from 'Constants/constants';

type TProps = {
	children: React.ReactNode;
};

const HeaderWrapper = ({ children }: TProps) => {
	const { currentPage } = useAtomValue(appAtom);
	const path = usePathname();

	const hideOnBookingFlow = () =>
		currentPage === PAGE_TYPE.BOOKING &&
		!doesCurrentRouteIncludeString(BOOKING_FLOW_STAGE.CONFIRMATION, path) &&
		!doesCurrentRouteIncludeString('choose-alternative', path);

	const shouldHideHeader = () => {
		return (
			hideOnBookingFlow() ||
			doesCurrentRouteIncludeString('buy-gift-credits', path) ||
			doesCurrentRouteIncludeString('post-covid', path) ||
			doesCurrentRouteIncludeString(
				'global-travel-reopening-tracker',
				path,
			) ||
			doesCurrentRouteIncludeString('supply-partner', path)
		);
	};

	if (shouldHideHeader()) return null;

	return <>{children}</>;
};

export default HeaderWrapper;
