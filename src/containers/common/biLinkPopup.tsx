import type { Dispatch, SetStateAction } from 'react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';

import {
	getUrgencyBannerSettingFromStore,
	updateUrgencyBannerActivationSetting,
	UrgencyBannerPopup,
} from '@headout/aqua'; // TODO: Remove this dependency

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { shouldShowBiLinkSuccessPopup } from 'Utils/biLinkHelperUtils';
import { getTgidBilink } from 'Utils/productUtils';
import { getCurrentPage } from 'Utils/stateUtils';
import { checkRouteMatch } from 'Utils/urlUtils';

import { fetchTgidBilinkConfig } from 'Thunks/bilink';
import {
	setShouldRemoveUrgencyBanner,
	setUrgencyBannerCouponApplied,
} from 'Actions/biLink';

import { PAGE_TYPE } from 'Constants/constants';

export type TBilinkConfig = {
	[key: string]: {
		bi: string;
		startTime: string;
		endTime: string;
	};
};

const BiLinkPopup = ({
	showTimerPopUp,
	setShowTimerPopUp,
}: {
	showTimerPopUp: boolean;
	setShowTimerPopUp: Dispatch<SetStateAction<boolean>>;
}) => {
	const router = useRouter();
	const { query } = router;

	const { biQuery, productId } = useMemo(() => {
		const { bi: biQuery, id: productId } = query;
		return { biQuery, productId };
	}, [query]);

	const [biLink, setBiLink] = useState(biQuery);

	const { tgidBilink, isBiLinkCouponApplied, currentPage } = useAppSelector(
		state => {
			const tgidBilink = getTgidBilink(state, router);
			const isBiLinkCouponApplied =
				state?.biLinkStore?.isBiLinkCouponApplied;
			const currentPage = getCurrentPage(state);

			return {
				tgidBilink,
				isBiLinkCouponApplied,
				currentPage,
			};
		},
	);

	const dispatch = useAppDispatch();
	const requestBilinkConfig = useCallback(
		() => dispatch(fetchTgidBilinkConfig()),
		[],
	);
	const onUrgencyBannerCouponApplied = (appliedState: boolean) =>
		dispatch(setUrgencyBannerCouponApplied(appliedState));
	const onShouldRemoveUrgencyBanner = (removalState: boolean) =>
		dispatch(setShouldRemoveUrgencyBanner(removalState));

	const canCurrentPageShowPopup =
		!(
			checkRouteMatch('/confirmation', router) ||
			checkRouteMatch('/help', router) ||
			checkRouteMatch('/voucher', router) ||
			checkRouteMatch('/manage-booking', router) ||
			checkRouteMatch('/profile', router) ||
			checkRouteMatch('/search', router) ||
			checkRouteMatch('/apps', router) ||
			checkRouteMatch('/choose-alternative', router) ||
			checkRouteMatch('/recommendations', router) ||
			checkRouteMatch('/payment', router)
		) && shouldShowBiLinkSuccessPopup({ router });

	useEffect(() => {
		onShouldRemoveUrgencyBanner(false);
		onUrgencyBannerCouponApplied(false);

		const handleUrgencyBanner = async () => {
			const urgencyBannerSetting =
				await getUrgencyBannerSettingFromStore();

			const { shouldActivate, biParam } = urgencyBannerSetting ?? {};

			if (shouldActivate && biParam && canCurrentPageShowPopup) {
				updateUrgencyBannerActivationSetting(false);
				if (biLink !== biParam) setBiLink(biParam);
			}
		};
		if (biLink !== biQuery) setBiLink(biQuery);
		handleUrgencyBanner();
	}, [biLink, biQuery]);

	useEffect(() => {
		if (productId && currentPage === PAGE_TYPE.EXPERIENCE) {
			requestBilinkConfig();
		}
	}, [requestBilinkConfig, productId, currentPage]);

	return (
		<UrgencyBannerPopup
			biLink={tgidBilink || biLink}
			setShowTimerPopUp={setShowTimerPopUp}
			showTimerPopUp={showTimerPopUp}
			isBiLinkCouponAutoApplied={isBiLinkCouponApplied}
			canCurrentPageShowPopup={canCurrentPageShowPopup}
		/>
	);
};

export default BiLinkPopup;
