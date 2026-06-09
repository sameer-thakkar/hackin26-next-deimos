/* eslint-disable import/namespace */
import { useCallback, useEffect, useRef } from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentCityTimeZone,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import { hpPartTwoTime } from 'Components/common/customHarryPotter';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useVariantDescriptors } from 'Hooks/useVariantDescriptors';
import { trackBookingFlowCTAClick } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isFlexiStart,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import {
	getCustomerCount,
	getPriceProfile,
	getSelectSlotDateTime,
} from 'Utils/bookingUtils';
import { formatTimeSuffix } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { getPriceTag } from 'Utils/pricingUtils';
import { getOpenDatedValidity } from 'Utils/productUtils';
import {
	getBooking,
	getCheckoutMetadataById,
	getCurrentLanguageCode,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { isFreeGuidedTour } from 'Utils/tourUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	HARRY_POTTER_CURSED_CHILD_TGID,
	PROFILE_TYPE,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TourSelectionBarWrapper = styled.div<{
	$marginTop?: boolean;
	isNewSelectPage?: boolean;
}>`
	width: 100%;
	align-items: center;
	padding: 1rem 0;
	border-top: 1px solid ${colors.GREY_DS.G7};
	border-bottom: 1px solid ${colors.GREY_DS.G7};
	${({ $marginTop }) =>
		$marginTop &&
		`
        margin-top: 1.25rem;
        border-top: none;
    `}
	${({ isNewSelectPage }) =>
		!isNewSelectPage &&
		`
       max-width: 49.5rem;
    `}
	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 61.9531rem;
	}
	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 55.0688rem;
	}
`;

const BarContent = styled.div`
	display: flex;
	margin: 0 auto;
	align-items: center;
`;

const PayableSection = styled.div`
	margin: 0.125rem 1.5rem 0.125rem 2rem;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: end;
	height: 2.75rem;
	gap: 0.25rem;
	.info {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
	}
	.per-person-price {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
	}
`;

const SelectionDetails = styled.div`
	display: grid;
	grid-row-gap: 0.25rem;
	justify-self: end;
	align-self: center;
	max-width: 25rem;
	margin-right: auto;
	.tour-name {
		color: ${colors.GREY['44']};
	}
`;

const ButtonWrapper = styled.div<{ $width?: string }>`
	height: fit-content;
	min-width: 8.875rem;
	width: ${({ $width }) => $width};
`;

type TourSelectionBarElementsProps = {
	id: string;
	tourName?: string;
	product?: any;
	onClick?: (...args: any[]) => any;
	isFlexi?: boolean;
	marginTop?: boolean;
	tourGroupName?: string;
	selectedTourId?: string;
	selectedDate?: string;
	selectedTime: string;
	isSelectionValid?: boolean;
	hasSingleVariant?: boolean;
	flowType: string;
	isSingleTime?: boolean;
	displaySelection: any;
	selectedDateFormat: any;
	isOpenDated: boolean;
	checkoutMetadata: any;
	experienceTimeZone: any;
	selectedVariantId?: number;
	host?: string;
	clickToActionLoadingState?: boolean;
	containerClassName?: string;
	disableScroll?: boolean;
	priceTag: any;
	currency: any;
	lang: string;
	callToActionText: string;
	ctaWidth?: string;
	showPax?: boolean;
	booking?: any;
	priceProfileType?: string;
	disableAutomaticScroll?: boolean;
	isNewSelectPage?: boolean;
	pricing?: any;
};

const TourSelectionBarElements = ({
	id: tgid,
	tourName,
	tourGroupName,
	selectedTourId,
	selectedDate,
	selectedTime,
	onClick,
	isSelectionValid,
	hasSingleVariant,
	flowType,
	isSingleTime,
	displaySelection = true,
	selectedDateFormat,
	isFlexi,
	marginTop,
	isOpenDated,
	checkoutMetadata,
	experienceTimeZone,
	clickToActionLoadingState = false,
	containerClassName = '',
	disableScroll = false,
	lang,
	callToActionText,
	ctaWidth,
	showPax,
	booking,
	priceProfileType,
	isNewSelectPage,
	pricing,
}: TourSelectionBarElementsProps) => {
	const intl = useIntlAdapter();
	const resolvedCallToActionText = callToActionText ?? intl.t('NEXT');
	const containerRef = useRef<HTMLDivElement>(null);
	const router = useRouter();
	const trackCtaLabel =
		resolvedCallToActionText === intl.t('NEXT')
			? intl.t('NEXT')
			: intl.t('SELECT_GUESTS');
	const scrollToCenter = useCallback(() => {
		const containerEl = containerRef?.current;
		if (!containerEl || disableScroll) return;

		const containerRect = (containerEl as any).getBoundingClientRect();
		const scrollTopDistance = window?.scrollY + containerRect.top;
		const screenCenterDistance = window?.innerHeight / 2;
		const elementHeight = containerRect.height;
		const scrollPosition =
			scrollTopDistance - screenCenterDistance + elementHeight;

		if (elementHeight > 0) reactScroll.scrollTo(scrollPosition);
	}, []);

	const isFGT = isFreeGuidedTour(String(tgid), booking?.selectedTourId);

	const { trackingProperties } = useVariantDescriptors({
		tourId: selectedTourId,
	});

	useEffect(() => {
		// Scroll into view in case single time experience or open dated
		if (isSingleTime || isOpenDated) {
			scrollToCenter();
		}
	}, [isSingleTime, selectedTourId, scrollToCenter, isOpenDated]);

	const onNextClick = () => {
		const {
			query: { id },
		} = router;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onClick();

		if (!booking?.isSelectPageExperimentalFlow?.desktop) {
			trackBookingFlowCTAClick({
				label: trackCtaLabel,
				tgid: id as string,
				[ANALYTICS_PROPERTIES.HAS_FREE_GT]: isFGT,
				flowType,
				...trackingProperties,
			});
		}
	};

	const formattedPersonString =
		showPax &&
		booking?.selectionMap &&
		Object.keys(booking?.selectionMap).length !== 0 &&
		`, ${getCustomerCount({
			selectionMap: booking?.selectionMap,
		})}  ${intl.t('GUESTS')}`;
	const formattedGroupString =
		showPax &&
		booking.groupSize &&
		`, ${intl.formatMessage('GROUP_OF', booking.groupSize)}`;
	const formattedPax =
		priceProfileType === PROFILE_TYPE.PER_PERSON
			? formattedPersonString
			: formattedGroupString;

	if (!selectedDate || !selectedTourId || !isSelectionValid) return null;
	const dayJSDate = dayjs(selectedDate);
	const dateString = dayJSDate.isValid()
		? dayJSDate.format(selectedDateFormat ?? 'MMM DD')
		: null;

	const dayJSTime = dayjs(selectedTime, 'HH:mm:ss');

	const { time: formattedTime } = getSelectSlotDateTime({
		booking,
		pricing,
		lang: lang,
	});

	// Harry Potter Cursed Child Harcoded Time
	const partTwoTime = hpPartTwoTime(selectedTime);
	const partTwodayJSTime = dayjs(partTwoTime, 'HH:mm:ss');

	const combinedTimeString =
		dayJSTime.isValid() &&
		!isFlexi &&
		`, ${formattedTime}${
			tgid === HARRY_POTTER_CURSED_CHILD_TGID
				? formatTimeSuffix(partTwodayJSTime.format(' & h:mma'))
				: ''
		}`;

	return (
		<TourSelectionBarWrapper
			$marginTop={marginTop}
			ref={containerRef}
			className={containerClassName}
			isNewSelectPage={isNewSelectPage}
		>
			<BarContent>
				<SelectionDetails>
					<Conditional if={displaySelection}>
						<TextBlock
							as='h2'
							typeSetLabel={TYPE_LABELS.SUBHEADING_LARGE}
							className='block tour-name'
						>
							{hasSingleVariant ? tourGroupName : tourName}
						</TextBlock>
					</Conditional>
					<TextBlock
						typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
						className='block date-time'
					>
						<Conditional if={isOpenDated}>
							{getOpenDatedValidity({
								checkoutMetadata,
								experienceTimeZone,
								selectedTourId,
								intl,
							})}
						</Conditional>

						<Conditional if={!isOpenDated}>
							{dateString}
							{combinedTimeString}
							{showPax && formattedPax}
						</Conditional>
					</TextBlock>
				</SelectionDetails>
				<ButtonWrapper $width={ctaWidth}>
					<Button
						as={'anchor'}
						variant='primary'
						state={
							clickToActionLoadingState ? 'loading' : 'default'
						}
						primaryText={capitalizeOnlyFirstLetter(
							resolvedCallToActionText,
						)}
						onClick={onNextClick}
						aria-label='Next Button'
						data-qa-marker={'tour-selection-bar-cta-button'}
						data-qa-id={'tour-selection-bar-cta-button'}
					/>
				</ButtonWrapper>
			</BarContent>
		</TourSelectionBarWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const zState = ownProps?.zState ?? {};
	const { id, selectedTourId, selectedDate, selectedTime } = ownProps;
	const pricing = getPricing(state, id);
	const { inventoryMapByTourDate, currency } = pricing ?? {};
	const host = getHost(state);
	const product = getProduct(state, id);
	const flowType = getAnalyticsFlowType(product);
	const isOpenDated = isTourGroupOpenDated(product);
	const { name: tourGroupName } = product;
	const { tourMap } = pricing;
	const selectedTour = tourMap?.[String(selectedTourId)]?.[0];
	const tourName = selectedTour?.variantName;
	const isFlexi = selectedTourId ? isFlexiStart(selectedTour) : false;
	const isSelectionValid =
		pricing?.inventoryMapByTourDate?.[selectedTourId]?.[selectedDate]
			?.length;
	const checkoutMetadata = getCheckoutMetadataById({ state, id });
	const lang = getCurrentLanguageCode(state);

	const experienceTimeZone = getCurrentCityTimeZone(zState);
	const inventory = inventoryMapByTourDate?.[selectedTourId]?.[
		selectedDate
	]?.filter((inv: any) => inv.startTime === selectedTime)?.[0];
	const firstAvailableInventory =
		inventoryMapByTourDate?.[selectedTourId]?.[selectedDate]?.[0];

	const priceTag = getPriceTag(
		selectedTime ? inventory ?? firstAvailableInventory : null,
		currency,
	);
	const booking = getBooking(state, id);
	const priceProfileType = getPriceProfile(
		pricing,
		booking,
	)?.priceProfileType;

	return {
		id,
		product,
		host,
		tourName,
		tourGroupName,
		isSelectionValid,
		flowType,
		isFlexi,
		isOpenDated,
		checkoutMetadata,
		experienceTimeZone,
		priceTag,
		lang,
		currency,
		booking,
		pricing,
		priceProfileType,
	};
};

const selectTourSelectionBarZState = (state: TStoreState) => ({
	currentCityCode: getCurrentCityCode(state),
	cities: getCitiesMap(state),
});

const ConnectedTourSelectionBar = (ownProps: any) => {
	const zState = useZStore(selectTourSelectionBarZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	return <TourSelectionBarElements {...ownProps} {...stateProps} />;
};

export default ConnectedTourSelectionBar;
