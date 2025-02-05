import React, { useEffect, useRef, useState } from 'react';

import Image from '@headout/aer/src/atoms/Image';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DateTimeDetails from 'Components/common/seatmapSelectPage/dateTimeDetails';
import SeatmapSeatsContainer from 'Components/common/seatmapSelectPage/seatsContainer';
import SeatmapSeatDetailsBottomBar from 'Components/mobile/seatmapSeatDetailsBottomBar';
import type { seatmapSeatsColumnProps } from 'Components/mobile/SeatmapSelectionDetails/interface';
import {
	CloseIconContainer,
	SeatsColumnWrapper,
	SeatsOverlayWrapper,
	SelectedSeatsDescription,
	SelectionDetailsHeader,
	SelectionDetailsHeaderWrapper,
} from 'Components/mobile/SeatmapSelectionDetails/styles';

import { CrossSvg } from 'Assets/svg/product';

import { checkIsMicroband, trackMwebDrawer } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { getTotalPriceForAllSeats } from 'Utils/bookingUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { removeBodyScroll } from 'Utils/scrollUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { HARRY_POTTER_CURSED_CHILD_TGID } from 'Constants/constants';
import { strings } from 'Constants/strings';

const SeatmapSeatsColumn = ({
	selectedSeats,
	currency,
	onSeatRemoved,
	onNextClick,
	onSeatAdd,
	enableUndoMode,
	invalidBookableFromSelectedSeats,
	nextButtonClicked,
	product,
	mbName,
	clearSelectedSeats,
}: seatmapSeatsColumnProps) => {
	const savedSeats = useRef([]);

	const [collapsed, setCollapsed] = useState(true);
	const [isClosed, setClosing] = useState(false);

	useEffect(() => {
		if (typeof window === 'undefined') return;
		if (!collapsed) removeBodyScroll(true);
		return () => {
			removeBodyScroll(false);
		};
	}, [collapsed]);

	const handleToggleView = () => {
		trackMwebDrawer({
			isOpen: collapsed,
			flowType: getAnalyticsFlowType(product),
			tgid: product.id,
			type: 'Selected Seat Drawer',
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
		});
		if (selectedSeats && selectedSeats.length === 0) setCollapsed(true);
		enableUndoMode?.(!!collapsed);
		setCollapsed(prevState => {
			if (!prevState) removeBodyScroll(false);
			return !prevState;
		});
	};

	const closeSeatDetails = () => {
		removeBodyScroll(false);
		enableUndoMode?.(!!collapsed);
		setCollapsed(true);
		trackMwebDrawer({
			isOpen: false,
			flowType: getAnalyticsFlowType(product),
			tgid: product.id,
			type: 'Selected Seat Drawer',
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
		});
	};

	const swallowClick = (e: any) => {
		e.stopPropagation();
	};
	const { name, id } = product ?? {};
	const isTwoPartShow = String(id) === HARRY_POTTER_CURSED_CHILD_TGID;
	const {
		totalPrice,
		scratchPrice,
		totalPriceWithoutCurrency,
		scratchPriceWithoutCurrency,
	} = getTotalPriceForAllSeats(selectedSeats, currency);
	const imageUrl =
		product && product?.imageUploads && product?.imageUploads?.[0]
			? product?.imageUploads?.[0]?.url
			: null;
	const imgixUrl = getImgixUrl({
		url: imageUrl,
		height: 120,
		quality: 25,
	});
	const showEmptyDiv =
		(!collapsed && totalPrice === '') ||
		(selectedSeats && selectedSeats.length === 0);
	if (showEmptyDiv) {
		return null;
	}

	return (
		<SeatsOverlayWrapper
			onClick={collapsed ? () => {} : handleToggleView}
			isExpanded={!collapsed}
		>
			<SeatsColumnWrapper
				close={isClosed}
				collapsed={collapsed}
				onClick={collapsed ? () => {} : swallowClick}
			>
				<SelectionDetailsHeaderWrapper collapsed={collapsed}>
					<div className='container'>
						<Image
							src={imgixUrl}
							style={{
								height: 48,
								aspectRatio: '16 / 10',
								borderRadius: '4px',
							}}
							fit='cover'
							alt={`${name} poster`}
						/>
						<SelectionDetailsHeader>
							<LSpan className='tour-name'>{name}</LSpan>
							<DateTimeDetails id={id} />
						</SelectionDetailsHeader>
					</div>
					<Conditional if={isTwoPartShow}>
						<SelectedSeatsDescription>
							{strings.TWO_PART_SHOW.SELECTED_SEATS_DESCRIPTION}
						</SelectedSeatsDescription>
					</Conditional>
				</SelectionDetailsHeaderWrapper>
				<CloseIconContainer
					onClick={closeSeatDetails}
					isTwoPart={isTwoPartShow}
					isOpen={!collapsed}
				>
					<CrossSvg />
				</CloseIconContainer>
				<SeatmapSeatsContainer
					savedSeats={savedSeats}
					clearSelectedSeats={() => {
						setClosing(true);
						setTimeout(() => {
							handleToggleView();
							clearSelectedSeats?.();
						}, 200);
					}}
					seatRemoved={onSeatRemoved}
					invalidBookableFromSelectedSeats={
						invalidBookableFromSelectedSeats
					}
					currency={currency}
					onSeatAdd={onSeatAdd}
					selectedSeats={selectedSeats}
				/>
				<SeatmapSeatDetailsBottomBar
					handleToggleView={handleToggleView}
					selectedSeats={selectedSeats}
					totalPrice={totalPrice}
					scratchPrice={scratchPrice}
					totalPriceWithoutCurrency={totalPriceWithoutCurrency}
					scratchPriceWithoutCurrency={scratchPriceWithoutCurrency}
					collapsed={collapsed}
					nextButtonClicked={nextButtonClicked}
					onNextClick={onNextClick}
				/>
			</SeatsColumnWrapper>
		</SeatsOverlayWrapper>
	);
};

export default SeatmapSeatsColumn;
