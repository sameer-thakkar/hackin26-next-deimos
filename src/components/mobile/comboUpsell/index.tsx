import React, { Fragment, useEffect, useState } from 'react';
import Lottie from 'react-lottie';
import { useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Router, { useRouter, withRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';

// eslint-disable-next-line import/extensions
import BlimpLottie from 'Assets/lottie/blimpAnimation.json';
// eslint-disable-next-line import/extensions
import ComboLottie from 'Assets/lottie/comboUpsell.json';
// eslint-disable-next-line import/extensions
import ConfusedDinoLottie from 'Assets/lottie/confusedDinoLottie.json';

import useClearSessionStorage from 'Hooks/useClearSessionStorage';
import useInternetReachable from 'Hooks/useInternetReachable';
import {
	getCommonUpsellAnalyticsProperties,
	trackEvent,
} from 'Utils/analytics';
import { getBookingFlowRoutes } from 'Utils/bookingFlowUtils';
import { getCityName, getHighestAvailableDiscount } from 'Utils/comboUpsell';
import { read, write } from 'Utils/sessionStoreUtil';
import {
	getBooking,
	getComboUpsellScreenData,
	getCurrentLanguageCode,
	getHost,
	getPricing,
	isComboDataFetching,
} from 'Utils/stateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';
import { openZendeskChatWidget } from 'Utils/zenchatUtils';

import { fetchComboUpsellData } from 'Thunks/comboUpsell';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import ComboScreenLoadingSkeleton from './comboScreenSkeleton';
import UpsellBottomBar from './comboUpsellbottomBar';
import type { MComboUpsell } from './interfaces';
import ProductScreenBottomDrawer from './productDrawer';
import {
	UpsellHeadingContainer,
	UpsellHeadingTop,
	UpsellLottieContainer,
	UpsellWrapper,
} from './styles';
import UpsellProductListWrapper from './upsellProductlistWrapper';

const ErrorScreen = dynamic(() =>
	import('@headout/aqua').then(module => module.ErrorScreen),
);

const comboLottieDefaultOptions = {
	loop: true,
	autoplay: true,
	animationData: ComboLottie,
	rendererSettings: {
		preserveAspectRatio: 'xMidYMid slice',
	},
};

const ComboUpsellScreenComponent = () => {
	const {
		query: { id: initialTourGroupId },
	} = useRouter();
	const [selectedCardTourGroupId, setSelectedCardTourGroupId] = useState<
		number | null
	>(null);
	const [moreDetailsId, setMoreDetailsId] = useState<number | null>(null);
	const [isPageViewedTracked, setIsPageViewedTracked] =
		useState<boolean>(false);

	const dispatch = useDispatch();
	const isInternetReachable: boolean = useInternetReachable();

	const {
		comboUpsellScreenData,
		lang,
		isComboDataFetchInProgress,
		prevProductPricing,
		prevSelectedTourId,
	}: {
		comboUpsellScreenData: MComboUpsell.IComboUpsellData;
		lang: string;
		isComboDataFetchInProgress: boolean;
		prevProductPricing: any;
		prevSelectedTourId: string;
	} = useSelector(state => {
		const prevBookingData = getBooking(state, initialTourGroupId) ?? {};
		const prevSelectedTourId = prevBookingData?.selectedTourId;

		return {
			comboUpsellScreenData: getComboUpsellScreenData(
				state,
				String(initialTourGroupId),
				String(prevSelectedTourId),
			),
			isComboDataFetchInProgress: isComboDataFetching(
				state,
				String(initialTourGroupId),
				String(prevSelectedTourId),
			),
			lang: getCurrentLanguageCode(state),
			host: getHost(state),
			prevProductPricing: getPricing(state, initialTourGroupId) ?? {},
			prevSelectedTourId,
		};
	});

	useClearSessionStorage('lastSelectedComboUpsellCardState');

	useEffect(() => {
		const storedLastSelectedState = read(
			'lastSelectedComboUpsellCardState',
		);
		const parsedLastSelectedState = JSON.parse(storedLastSelectedState);

		if (storedLastSelectedState) {
			setSelectedCardTourGroupId(
				parsedLastSelectedState?.[initialTourGroupId as string] ?? null,
			);
		}
	}, [initialTourGroupId]);

	useEffect(() => {
		const storedLastSelectedState = read(
			'lastSelectedComboUpsellCardState',
		);
		const parsedLastSelectedState =
			JSON.parse(storedLastSelectedState) ?? {};

		write(
			'lastSelectedComboUpsellCardState',
			JSON.stringify({
				...parsedLastSelectedState,
				[initialTourGroupId as string]: selectedCardTourGroupId,
			}),
		);
	}, [initialTourGroupId, selectedCardTourGroupId]);

	useEffect(() => {
		if (comboUpsellScreenData && !isPageViewedTracked) {
			const upsellProductsCount =
				comboUpsellScreenData?.recommendations?.length;

			trackEvent({
				eventName: ANALYTICS_EVENTS.COMBO_UPSELL.PAGE_VIEWED,
				[ANALYTICS_PROPERTIES.COMBO_UPSELL.COUNT_PRODUCTS]:
					upsellProductsCount,
			});

			setIsPageViewedTracked(true);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [comboUpsellScreenData]);

	/**
	 * Fetching tgid-wise combo upsell data
	 */
	useEffect(() => {
		if (
			!comboUpsellScreenData &&
			initialTourGroupId &&
			prevSelectedTourId
		) {
			const { currency } = prevProductPricing;
			dispatch(
				fetchComboUpsellData({
					id: String(initialTourGroupId),
					tourId: prevSelectedTourId,
					lang,
					currency: currency?.code,
				}),
			);
		}
	}, [
		comboUpsellScreenData,
		dispatch,
		initialTourGroupId,
		lang,
		prevProductPricing,
		prevSelectedTourId,
	]);

	if (!isInternetReachable) {
		return (
			<ErrorScreen
				heading={strings.COMBO_UPSELL.UH_OH}
				subHeading={strings.COMBO_UPSELL.INTERNET_DISCONNECTED}
				lottieSrc={ConfusedDinoLottie}
				primaryTitle={strings.COMBO_UPSELL.TRY_AGAIN_CTA}
				primaryOnPress={() => {
					trackEvent({
						eventName: ANALYTICS_EVENTS.COMBO_UPSELL.CTA_CLICKED,
						[ANALYTICS_PROPERTIES.COMBO_UPSELL.CTA_TYPE]:
							'Try Again',
					});
					Router.reload();
				}}
				runOnMount={() => {
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.COMBO_UPSELL.ERROR_PAGE_VIEWED,
						[ANALYTICS_PROPERTIES.COMBO_UPSELL.ERROR_TYPE]:
							'Internet Connection',
					});
				}}
				shouldDisableDefaultTracking={true}
			/>
		);
	}

	if (isComboDataFetchInProgress) {
		return <ComboScreenLoadingSkeleton />;
	} else if (
		comboUpsellScreenData?.error ||
		!comboUpsellScreenData ||
		!initialTourGroupId
	) {
		return (
			<ErrorScreen
				heading={strings.COMBO_UPSELL.FAILED_TO_LOAD}
				subHeading={strings.COMBO_UPSELL.TRY_AGAIN}
				lottieSrc={BlimpLottie}
				primaryTitle={strings.MANAGE_MY_BOOKING.RELOAD}
				secondaryTitle={strings.MANAGE_MY_BOOKING.CHAT_WITH_US}
				primaryOnPress={() => {
					trackEvent({
						eventName: ANALYTICS_EVENTS.COMBO_UPSELL.CTA_CLICKED,
						[ANALYTICS_PROPERTIES.COMBO_UPSELL.CTA_TYPE]: 'Reload',
					});
					Router.reload();
				}}
				secondaryOnPress={() => {
					trackEvent({
						eventName: ANALYTICS_EVENTS.COMBO_UPSELL.CTA_CLICKED,
						[ANALYTICS_PROPERTIES.COMBO_UPSELL.CTA_TYPE]:
							'Chat With Us',
					});
					openZendeskChatWidget();
				}}
				runOnMount={() => {
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.COMBO_UPSELL.ERROR_PAGE_VIEWED,
						[ANALYTICS_PROPERTIES.COMBO_UPSELL.ERROR_TYPE]:
							'Failed to load page',
					});
				}}
				shouldDisableDefaultTracking={true}
			/>
		);
	}

	const { recommendations: comboRecommendations } = comboUpsellScreenData;
	const cityName = getCityName(comboRecommendations);
	const highestAvailableComboDiscount =
		getHighestAvailableDiscount(comboRecommendations);

	const isSkippingEnabled = selectedCardTourGroupId === null;

	const onProductSelection = (recommendedTourGroupId: number | null) => {
		if (recommendedTourGroupId) {
			setSelectedCardTourGroupId(recommendedTourGroupId);

			const comboUpsellCardData = comboRecommendations?.filter(
				recommendation =>
					recommendation?.amtourGroupCard?.id ===
					recommendedTourGroupId,
			)[0];
			const productIndex =
				comboRecommendations?.findIndex(
					recommendation =>
						recommendation?.amtourGroupCard?.id ===
						recommendedTourGroupId,
				) + 1;

			const {
				amtourGroupCard: { averageRating, listingPrice, ratingCount },
				comboDetails: { comboTourGroupId, comboDiscount },
			} = comboUpsellCardData ?? {};

			trackEvent({
				eventName: ANALYTICS_EVENTS.COMBO_UPSELL.PRODUCT_SELECTED,
				...getCommonUpsellAnalyticsProperties(
					{
						comboTourGroupId,
						averageRating,
						ratingCount,
						recommendedProductsCount: comboRecommendations?.length,
						productIndex,
						currency: listingPrice?.currencyCode,
						finalPrice: listingPrice?.finalPrice,
						comboDiscount,
					},
					{},
				),
			});
		}
	};

	const onProductUnselection = () => {
		setSelectedCardTourGroupId(null);
	};

	const onMoreDetailsClicked = (recommendedTourGroupId: number) => {
		if (recommendedTourGroupId) {
			setMoreDetailsId(recommendedTourGroupId);
		}
	};

	const onMoreDetailsDrawerClose = () => {
		setMoreDetailsId(null);
	};

	const bottomBarCTAAction = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.COMBO_UPSELL.CTA_CLICKED,
			...getCommonUpsellAnalyticsProperties(
				{},
				{
					[ANALYTICS_PROPERTIES.COMBO_UPSELL.CTA_TYPE]: "I'll Skip",
				},
			),
		});

		const { lang } = Router.query;
		const url = window?.location.href || Router.asPath;
		const query = getQueryObjectFromUrl(url);

		const {
			calculatedRoute,
			calculatedPagesRoute,
			// @ts-expect-error
		} = getBookingFlowRoutes({
			id: initialTourGroupId,
			lang,
			query,
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
		});

		Router.push(calculatedPagesRoute, calculatedRoute);
	};

	return (
		<Fragment>
			<UpsellWrapper>
				<UpsellHeadingContainer>
					<UpsellHeadingTop>
						<h2 className='notranslate upsell-book-together-title'>
							{strings.COMBO_UPSELL.SCREEN_TITLE}{' '}
							<span className='upsell-gradient-title'>
								{strings.formatString(
									strings.COMBO_UPSELL
										.SCREEN_TITLE_OFF_PERCENT,
									// @ts-ignore-next-line to be fixed by code owners
									highestAvailableComboDiscount,
								)}
							</span>
						</h2>
						<UpsellLottieContainer>
							<Lottie
								options={comboLottieDefaultOptions}
								isClickToPauseDisabled={true}
								height={100}
								width={120}
							/>
						</UpsellLottieContainer>
					</UpsellHeadingTop>
					<LP className='upsell-heading-para'>
						{strings.formatString(
							strings.COMBO_UPSELL.SCREEN_SUBTEXT,
							// @ts-ignore-next-line to be fixed by code owners
							cityName,
						)}
					</LP>
				</UpsellHeadingContainer>
				<UpsellProductListWrapper
					initialTourGroupId={String(initialTourGroupId)}
					onMoreDetailsClicked={onMoreDetailsClicked}
					onProductSelection={onProductSelection}
					onProductUnselection={onProductUnselection}
					recommendedProductsList={
						comboUpsellScreenData.recommendations
					}
					selectedCardId={selectedCardTourGroupId}
				/>
			</UpsellWrapper>
			<Conditional if={isSkippingEnabled}>
				<UpsellBottomBar
					bottomBarAction={bottomBarCTAAction}
					bottomBarText={
						isSkippingEnabled
							? strings.COMBO_UPSELL.CTA.SKIP
							: strings.COMBO_UPSELL.CTA.PROCEED_TO_CHECKOUT
					}
					isSkippingEnabled={isSkippingEnabled}
				/>
			</Conditional>
			<ProductScreenBottomDrawer
				id={moreDetailsId}
				isProductSelected={Boolean(
					moreDetailsId === selectedCardTourGroupId,
				)}
				visible={Boolean(moreDetailsId)}
				heading={strings.COMBO_UPSELL.PRODUCT_MORE_DETAILS}
				onProductSelection={onProductSelection}
				onBottomDrawerClose={onMoreDetailsDrawerClose}
			/>
		</Fragment>
	);
};

export default withRouter(ComboUpsellScreenComponent);
