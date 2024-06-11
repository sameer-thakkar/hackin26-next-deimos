import React, {
	Dispatch,
	SetStateAction,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import {
	getUrgencyBannerSettingFromStore,
	updateUrgencyBannerActivationSetting,
	UrgencyBannerPopup,
} from '@headout/aqua';

import {
	decodeUtf8BiLink,
	getBannerInfo,
	shouldShowBiLinkSuccessPopup,
} from 'Utils/biLinkHelperUtils';
import { getTgidBilink } from 'Utils/productUtils';
import {
	getCurrentCity,
	getCurrentPage,
	getProduct,
	getSandboxID,
} from 'Utils/stateUtils';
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
	const hsid = useSelector(getSandboxID);
	const router = useRouter();
	const { query } = router;

	const { biQuery, productId } = useMemo(() => {
		const { bi: biQuery, id: productId } = query;
		return { biQuery, productId };
	}, [query]);

	const [biLink, setBiLink] = useState(biQuery);

	const { tgidBilink, city, isBiLinkCouponApplied, currentPage, product } =
		useSelector((state: any) => {
			const tgidBilink = getTgidBilink(state, router);
			const city = getCurrentCity(state);
			const isBiLinkCouponApplied =
				state?.biLinkStore?.isBiLinkCouponApplied;
			const currentPage = getCurrentPage(state);
			const product = getProduct(state, productId);

			return {
				tgidBilink,
				city,
				isBiLinkCouponApplied,
				currentPage,
				product,
			};
		});

	const dispatch = useDispatch();
	const requestBilinkConfig = useCallback(
		() => dispatch(fetchTgidBilinkConfig()),
		[],
	);
	const onUrgencyBannerCouponApplied = (appliedState: boolean) =>
		dispatch(setUrgencyBannerCouponApplied(appliedState));
	const onShouldRemoveUrgencyBanner = (removalState: boolean) =>
		dispatch(setShouldRemoveUrgencyBanner(removalState));

	let bannerInfoFromBiLink = getBannerInfo(router, city);
	const { applyUtfDecoding } = bannerInfoFromBiLink;
	if (applyUtfDecoding) {
		bannerInfoFromBiLink = decodeUtf8BiLink(router);
	}

	const canCurrentPageShowPopup =
		!(
			checkRouteMatch('/confirmation', router) ||
			checkRouteMatch('/help', router) ||
			checkRouteMatch('/voucher', router) ||
			checkRouteMatch('/manage-booking', router) ||
			checkRouteMatch('/profile', router) ||
			checkRouteMatch('/search', router) ||
			checkRouteMatch('/apps', router) ||
			checkRouteMatch('/choose-alternative', router)
		) && shouldShowBiLinkSuccessPopup({ hsid, router, product });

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
