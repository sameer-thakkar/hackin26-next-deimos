import React from 'react';
import type { BaseRouter } from 'next/dist/shared/lib/router/router';

import { UrgencyBannerSticky } from '@headout/aqua';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getProductIdFromLocation } from 'Utils/productUtils';
import { checkRouteMatch } from 'Utils/urlUtils';

import {
	CREATORS_CAMPAIGN_ROUTE,
	HARDCODED_BILINKS,
} from 'Constants/constants';

const BiLinkBanner = ({
	location,
	setShowTimerPopUp,
	isBiLinkCouponApplied,
	shouldRemoveUrgencyBanner,
}: {
	location: BaseRouter;
	setShowTimerPopUp: React.Dispatch<React.SetStateAction<boolean>>;
	isBiLinkCouponApplied?: boolean;
	shouldRemoveUrgencyBanner?: boolean;
}) => {
	const canCurrentPageShowSticky = !(
		checkRouteMatch('/confirmation', location) ||
		checkRouteMatch('/help', location) ||
		checkRouteMatch('/voucher', location) ||
		checkRouteMatch('/manage-booking', location) ||
		checkRouteMatch('/profile', location) ||
		checkRouteMatch('/search', location) ||
		checkRouteMatch('/apps', location) ||
		checkRouteMatch('/recommendations', location) ||
		checkRouteMatch('/choose-alternative', location) ||
		checkRouteMatch('/payment', location) ||
		checkRouteMatch(CREATORS_CAMPAIGN_ROUTE, location)
	);

	if (!canCurrentPageShowSticky) {
		return null;
	}

	const productID: string = getProductIdFromLocation(location);
	const hardCodedBiLink = (HARDCODED_BILINKS as Record<string, string>)[
		productID
	];
	const biLink = hardCodedBiLink ?? location.query.bi;

	return (
		<UrgencyBannerSticky
			biLink={biLink}
			setShowTimerPopUp={setShowTimerPopUp}
			shouldRemoveUrgencyBanner={!!shouldRemoveUrgencyBanner}
			isBiLinkCouponAutoApplied={!!isBiLinkCouponApplied}
		/>
	);
};

const mapStateToProps = (state: any) => ({
	shouldRemoveUrgencyBanner: state?.biLinkStore?.shouldRemoveUrgencyBanner,
	isBiLinkCouponApplied: state?.biLinkStore?.isBiLinkCouponApplied,
});

const ConnectedBiLinkBanner = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	return <BiLinkBanner {...ownProps} {...stateProps} />;
};

export default ConnectedBiLinkBanner;
