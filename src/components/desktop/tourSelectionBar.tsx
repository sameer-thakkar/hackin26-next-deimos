/* eslint-disable import/namespace */
import React from 'react';
import { connect } from 'react-redux';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import { animateScroll as reactScroll } from 'react-scroll';
import { useRouter } from 'next/router';
import styled from 'styled-components';

import Button from '@headout/aer/src/atoms/Button';
import TextBlock from '@headout/aer/src/atoms/TextBlock';

import Conditional from 'Components/common/conditional';
import { hpPartTwoTime } from 'Components/common/customHarryPotter';

import { trackBookingFlowCTAClick } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isFlexiStart,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import dayjs from 'Utils/dayjsUtil';
import { getOpenDatedValidity } from 'Utils/productUtils';
import {
	getCheckoutMetadataById,
	getCurrentCityTimeZone,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

import { HARRY_POTTER_CURSED_CHILD_TGID } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TourSelectionBarWrapper = styled.div<{ $marginTop?: boolean }>`
	width: 100%;
	align-items: center;
	padding: 1.6rem 0;
	border-top: 1px solid ${colors.GREY_DS.G7};
	border-bottom: 1px solid ${colors.GREY_DS.G7};
	max-width: 79.3rem;
	${({ $marginTop }) =>
		$marginTop &&
		`
		margin-top: 2rem;
		border-top: none;
	`}
	@media (min-width: 1024px) and (max-width: 1280px) {
		max-width: 99.125rem;
	}

	@media (min-width: 1280px) and (max-width: 1400px) {
		max-width: 88.11rem;
	}
`;

const BarContent = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	justify-content: space-between;
	margin: 0 auto;
`;

const SelectionDetails = styled.div`
	display: grid;
	grid-row-gap: 0.4rem;
	justify-self: end;
	align-self: center;
	max-width: 40rem;

	.tour-name {
		color: ${colors.GREY['44']};
	}
`;

const ButtonWrapper = styled.div`
	height: fit-content;
	min-width: 14.2rem;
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
}: TourSelectionBarElementsProps) => {
	const containerRef = React.useRef<HTMLDivElement>(null);
	const router = useRouter();
	const scrollToCenter = React.useCallback(() => {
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

	React.useEffect(() => {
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
		trackBookingFlowCTAClick({
			label: EN.NEXT,
			tgid: id as string,
			flowType,
		});
	};

	if (!selectedDate || !selectedTourId || !isSelectionValid) return null;
	const dayJSDate = dayjs(selectedDate);
	const dayJSTime = dayjs(selectedTime, 'HH:mm:ss');

	// Harry Potter Cursed Child Harcoded Time
	const partTwoTime = hpPartTwoTime(selectedTime);
	const partTwodayJSTime = dayjs(partTwoTime, 'HH:mm:ss');
	return (
		<TourSelectionBarWrapper
			$marginTop={marginTop}
			ref={containerRef}
			className={containerClassName}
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
							})}
						</Conditional>

						<Conditional if={!isOpenDated}>
							{dayJSDate.isValid()
								? dayJSDate.format(
										selectedDateFormat ?? 'MMM DD',
								  )
								: null}
							{dayJSTime.isValid() && !isFlexi
								? `${dayJSTime.format(', hh:mm A')} ${
										tgid === HARRY_POTTER_CURSED_CHILD_TGID
											? partTwodayJSTime.format(
													'& hh:mm A',
											  )
											: ''
								  } `
								: null}
						</Conditional>
					</TextBlock>
				</SelectionDetails>

				<ButtonWrapper>
					<Button
						size='large'
						color='purps'
						variant='primary'
						text={strings.NEXT}
						onClick={onNextClick}
						aria-label='Next Button'
						isLoading={clickToActionLoadingState}
					/>
				</ButtonWrapper>
			</BarContent>
		</TourSelectionBarWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { id, selectedTourId, selectedDate } = ownProps;
	const pricing = getPricing(state, id);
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

	const experienceTimeZone = getCurrentCityTimeZone(state);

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
	};
};

const TourSelectionBar = connect(
	mapStateToProps,
	null,
)(TourSelectionBarElements);

export default TourSelectionBar;
