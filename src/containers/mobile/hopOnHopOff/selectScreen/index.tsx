import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Router, { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { css } from '@headout/pixie/css';

import BottomBar from 'Containers/mobile/bottomBar';
import SelectionSwipesheets from 'Containers/mobile/SelectionSwipesheets';

import Conditional from 'Components/common/conditional';
import BottomCta from 'Components/common/hopOnHopOff/bottomCta';
import { DvtReviewsSection } from 'Components/common/hopOnHopOff/contentSections/reviews/dvtReviewSection';
import TabContainer from 'Components/common/hopOnHopOff/tabsSection';
import { DetailsSection } from 'Components/common/newSelectScreen/newSelectPageContent';
import { SlideInAnimate } from 'Components/common/slideInAnimate';
import HopOnHopMobileVariantSelector from 'Components/mobile/hopOnHopOff/variantSelector';
import { ScrollButton } from 'Components/mobile/newSelectPage/scrollButton';

import { useDvtPicker } from 'Hooks/useDvtPicker';
import { useVariantDescriptors } from 'Hooks/useVariantDescriptors';
import { trackEvent } from 'Utils/analytics';
import {
	getBookingFlowRoute,
	getBookingFlowUrl,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { isHeadoutHost } from 'Utils/hostUtils';
import {
	hasMultipleAvailableVariants,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import {
	getBooking,
	getHost,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getSelectedTourId,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import { SELECT_PAGE } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	MWEB_DRAWER_TYPES,
} from 'Constants/constants';

const ContentSectionWrapper = styled.div`
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 2.25rem;
	margin-top: 0.5rem;
	padding: 0 1rem 5.5rem 1rem;
	overflow-x: hidden;
`;

const HohoBottomBarWrapper = styled.div`
	.bottom-bar-hoho {
		position: static;
	}
`;

const HopOnHopOffSelectScreenMobile = ({
	showCartPage,
}: {
	showCartPage?: boolean;
}) => {
	const router = useRouter();
	const { query } = router;

	const { id, lang } = query;

	const {
		selectedDate,
		selectedTime,
		selectedTourId,
		selectedVariantId,
		product,
		host,
		filterValue,
	} = useSelector(state => ({
		selectedDate: getSelectedDate(state, id),
		selectedTime: getSelectedTime(state, id),
		selectedTourId: getSelectedTourId(state, id),
		selectedVariantId: getSelectedVariantId(state, id),
		product: getProduct(state, id),
		host: getHost(state),
		filterValue: getBooking(state, id)?.filterValue,
	}));

	const isSingleVariant = !hasMultipleAvailableVariants(product);

	const [isScrollButtonActive, setIsScrollButtonActive] = useState(false);
	const [hasUserScrolled, setHasUserScrolled] = useState(
		Boolean(selectedTime),
	);

	const { timeSlots } = useDvtPicker();
	const { name } = product ?? {};

	useEffect(() => {
		trackEvent({
			eventName: SELECT_PAGE.PAGE_VIEWED,
		});
	}, []);

	useEffect(() => {
		if (isScrollButtonActive && !hasUserScrolled) {
			setHasUserScrolled(true);
		}
	}, [isScrollButtonActive]);

	const { trackingProperties } = useVariantDescriptors({
		tourId: selectedTourId,
	});

	const getNextStage = () => {
		if (router.asPath.includes(`/${BOOKING_FLOW_SUBSTAGE.PAX}`)) {
			if (showCartPage) {
				return BOOKING_FLOW_STAGE.RECOMMENDATIONS;
			}

			return BOOKING_FLOW_STAGE.CHECKOUT;
		}

		return BOOKING_FLOW_STAGE.SELECT;
	};

	const getNextSubStage = () => {
		const subStage = router?.asPath
			?.split(`/${BOOKING_FLOW_STAGE.SELECT}/`)?.[1]
			?.split('?')
			.filter(e => e !== '/')[0];

		const isOpenDated = isTourGroupOpenDated(product);

		if (subStage === '' && timeSlots?.length !== 1) {
			if (isSingleVariant && selectedTime) {
				return BOOKING_FLOW_SUBSTAGE.PAX;
			}
			return BOOKING_FLOW_SUBSTAGE.TIME;
		}

		if (router.asPath.includes(`/${BOOKING_FLOW_SUBSTAGE.PAX}`)) {
			return '';
		}

		if (router.asPath.includes(`/${BOOKING_FLOW_SUBSTAGE.TIME}`)) {
			return BOOKING_FLOW_SUBSTAGE.PAX;
		}

		return timeSlots?.length > 1 && !isOpenDated
			? BOOKING_FLOW_SUBSTAGE.TIME
			: BOOKING_FLOW_SUBSTAGE.PAX;
	};

	const nextRoute = getBookingFlowRoute({
		lang,
		stage: getNextStage(),
		subStage: getNextSubStage(),
		date: selectedDate,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
	});

	const nextUrl = getBookingFlowUrl({
		id,
		lang,
		stage: getNextStage(),
		subStage: getNextSubStage(),
		date: selectedDate,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
	});

	const onProceedToCheckout = () => {
		trackEvent({
			eventName: 'Select Page CTA Clicked',
			Label: 'Next',
			'Drawer Type': 'Main Drawer',
			...trackingProperties,
		});

		Router.push(nextRoute, nextUrl);
	};

	const showFilterSelection =
		isGuidedTourFlow(product) || isFilterPropertiesFlow(product);

	const bottomBarIn =
		selectedTourId &&
		(!isSingleVariant || selectedTime) &&
		(!showFilterSelection || filterValue);

	return (
		<div
			className={css({
				paddingTop: !isHeadoutHost(host) ? '57px' : 0,
				paddingBottom: isHeadoutHost(host)
					? bottomBarIn
						? '88px'
						: '64px'
					: 0,
			})}
		>
			<Conditional if={!isHeadoutHost(host)}>
				<ScrollButton
					hasUserScrolled={hasUserScrolled}
					pushAboveBottomBar={bottomBarIn}
				/>
				<TabContainer
					hasScrolled={isScrollButtonActive}
					setHasScrolled={setIsScrollButtonActive}
					name={name}
				/>
			</Conditional>
			<HopOnHopMobileVariantSelector />
			<Conditional if={!isHeadoutHost(host)}>
				<ContentSectionWrapper id='content-section-wrapper'>
					<DetailsSection tgid={Number(id)} />
					<DvtReviewsSection tgid={Number(id)} />
				</ContentSectionWrapper>
			</Conditional>

			<Conditional if={!selectedTourId || isSingleVariant}>
				<BottomCta
					isSingleVariant={isSingleVariant}
					onProceedClicked={onProceedToCheckout}
				/>
			</Conditional>

			<SlideInAnimate
				in={bottomBarIn}
				animateDurationInMS={300}
				enterTransitionDelayString='600ms'
				timingFunction='ease-in-out'
				additionalStyles={{
					position: 'fixed',
					bottom: 0,
					left: 0,
					right: 0,
					zIndex: 1000,
				}}
			>
				<HohoBottomBarWrapper>
					<BottomBar
						id={id}
						show={true}
						nextRoute={nextRoute}
						containerClassName='bottom-bar-hoho'
						nextUrl={nextUrl}
						drawerType={MWEB_DRAWER_TYPES.TIME_DRAWER}
						isOpenDated={false}
						isRevampExp={false}
						tourId={selectedTourId}
						onProceedToCheckout={onProceedToCheckout}
						isNewSelectPage
					/>
				</HohoBottomBarWrapper>
			</SlideInAnimate>

			<SelectionSwipesheets />
		</div>
	);
};

export default HopOnHopOffSelectScreenMobile;
