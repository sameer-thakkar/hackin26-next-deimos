import { useCallback, useEffect, useState } from 'react';

import { Icon } from '@headout/eevee';
import CloseIcon from '@headout/onix/web/ui/cross/Cross';
import { css } from '@headout/pixie/css';

import { ArrowLeft } from 'Assets/svg/header/ArrowLeft';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	checkNonFilterToursExist,
	getFilterVsTourIdMapping,
	hasSingleTimeSlot,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { isGuidedTourFlow, isSingleVariantProduct } from 'Utils/productUtils';
import { getBooking, getPricing, getProduct } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';

const swipesheetHeaderWrapperStyles = css({
	display: 'flex',
	gap: '0.5rem',
	padding: '1.5rem 1rem 1rem 1rem',
	position: 'sticky',
	alignItems: 'center',
	top: 0,
	zIndex: 1000,
	background: 'semantic.surface.light.white',
	borderTopLeftRadius: '1.25rem',
	borderTopRightRadius: '1.25rem',
	textStyle: 'heading.small',
	borderBottom: `1px solid`,
	borderColor: 'core.grey.300',
	willChange: 'transform',
});

const swipeSheetHeaderContentStyles = (showBackButton: boolean) =>
	css({
		flex: 1,
		transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1)',
		display: 'flex',
		transform: showBackButton ? 'translateX(0)' : 'translateX(-32px)',
		alignItems: 'center',
		willChange: 'transform',
	});

const backButtonWrapperStyles = (showBackButton: boolean) =>
	css({
		willChange: 'transform, opacity',
		transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
		opacity: showBackButton ? 1 : 0,
		height: '1.875rem',
		margin: '0 0.5rem 0 0',
		pointerEvents: showBackButton ? 'auto' : 'none',
		paddingX: 'space.4',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
	});

const closeButtonStyles = css({
	'& > svg > path': {
		stroke: 'core.grey.600',
	},
});

export const SwipesheetTitle = ({
	id,
	selectionStage,
	handleBackButtonClick,
	handleCloseButtonClick,
}: {
	selectionStage: 'variant' | 'time' | 'pax' | 'loadingCheckout' | null;
	id: string;
	handleBackButtonClick: (previousStage: 'variant' | 'time' | null) => void;
	handleCloseButtonClick: () => void;
}) => {
	const intl = useIntlAdapter();
	const [showBackButton, setShowBackButton] = useState(false);

	const {
		product,
		pricing,
		booking: {
			selectedDate,
			selectedTourId,
			filterValue,
			isSelectPageExperimentalFlow: { mweb },
		},
	} = useAppSelector(state => ({
		product: getProduct(state, id),
		pricing: getPricing(state, id),
		booking: getBooking(state, id),
	}));

	// Calculating time data for the title
	const { inventoryMap } = pricing ?? {};
	const isSingleTime = hasSingleTimeSlot(
		inventoryMap,
		selectedDate,
		selectedTourId,
	);

	// Calculating language data for the title
	const isGuidedTour = isGuidedTourFlow(product);
	const filterVsTourIdMapping = getFilterVsTourIdMapping({
		pricing,
		filterType: 'LANGUAGE_CODE',
	});
	const hasNonFilterTours = checkNonFilterToursExist({
		pricing,
		filterType: 'LANGUAGE_CODE',
	});
	const isSingleFilterVariant =
		filterVsTourIdMapping?.[filterValue]?.length === 1;
	const isTicketSwipesheetPresent =
		isGuidedTour &&
		filterValue &&
		!mweb &&
		(hasNonFilterTours || !isSingleFilterVariant);

	const hasSingleVariant = isSingleVariantProduct(product);
	const isOpenDated = isTourGroupOpenDated(product);
	const isTimeSwipesheetPresent =
		!hasSingleVariant &&
		!(isSingleTime && selectedDate && selectedTourId && !isOpenDated);

	const getTitle = useCallback(() => {
		switch (selectionStage) {
			case 'variant':
				return intl.t('SELECT_YOUR_OPTION');
			case 'time':
				if (isSingleTime) return intl.t('SINGLE_TIME');
				return intl.t('SELECT_TIME');
			case 'pax':
				return intl.t('CP_SELECT_NUMBER_OF_TIX');
			case 'loadingCheckout':
				return intl.t('CP_SELECT_NUMBER_OF_TIX');
		}
	}, [selectionStage, isSingleTime, intl]);

	const getPreviousStage = () => {
		switch (selectionStage) {
			case 'time':
				if (isGuidedTour && isTicketSwipesheetPresent) return 'variant';
				return null;
			case 'pax':
				if (isSingleTime && isGuidedTour && isTicketSwipesheetPresent)
					return 'time';
				if (!isSingleTime) return null;
				return 'time';
		}
		return null;
	};

	useEffect(() => {
		if (
			selectionStage === 'time' &&
			isGuidedTour &&
			isTicketSwipesheetPresent
		) {
			setShowBackButton(true);
		} else if (
			selectionStage === 'pax' &&
			isGuidedTour &&
			isTicketSwipesheetPresent
		) {
			setShowBackButton(true);
		} else if (selectionStage === 'pax' && isTimeSwipesheetPresent) {
			setShowBackButton(true);
		} else if (selectionStage !== 'loadingCheckout') {
			setShowBackButton(false);
		}
	}, [selectionStage]);

	return (
		<div className={swipesheetHeaderWrapperStyles}>
			<div className={swipeSheetHeaderContentStyles(showBackButton)}>
				<div className={backButtonWrapperStyles(showBackButton)}>
					<Icon
						svg={ArrowLeft}
						stroke={colors.GREY_DS.G2}
						aria-label='arrow-left'
						height={20}
						width={20}
						onClick={() =>
							handleBackButtonClick(getPreviousStage())
						}
					/>
					{/* <Button
						variant='tertiary'
						btnType='black'
						size='medium'
						as='button'
						primaryText=''
						onClick={() =>
							handleBackButtonClick(getPreviousStage())
						}
						width='1.875rem'
						overrideStyles={{
							root: {
								height: '1.875rem',
								backgroundColor: 'red',
								border: 'none',
							},
						}}
						icon={
							<ArrowLeft
								stroke={colors.GREY_DS.G2}
								aria-label='arrow-left'
							/>
						}
					/> */}
				</div>

				<div>{getTitle()}</div>
			</div>
			<Icon
				svg={CloseIcon}
				width={20}
				height={20}
				onClick={handleCloseButtonClick}
				className={closeButtonStyles}
				data-qa-marker='mobile-popup-close-button'
			/>
		</div>
	);
};
