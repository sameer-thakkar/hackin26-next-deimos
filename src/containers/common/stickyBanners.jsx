import React from 'react';
import { withRouter } from 'next/router';
import PromotionalPopup from 'Components/desktop/promotionalPopup';
import CouponCodeBanner from 'Components/common/couponCodeBanner';
import PlatformUtils from 'Utils/platformUtils';

const StickyBanner = ({ router: location }) => {
	return PlatformUtils.isDesktop() ? (
		<PromotionalPopup location={location} />
	) : (
		<CouponCodeBanner location={location} />
	);
};

export default withRouter(StickyBanner);
