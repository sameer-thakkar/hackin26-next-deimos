import React from 'react';
import styled from 'styled-components';

import FromPrice from 'Containers/mobile/fromPrice';

import { trackEvent } from 'Utils/analytics';
import {
	getInventoryType,
	getSchedule,
	isSingleTimeMultiTourProduct,
} from 'Utils/bookingFlowUtils';

import { INVENTORY_STRUCTURE, INVENTORY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import DangerousHTML from '../common/dangerousHTML';
import LSpan from '../common/localizedTags/localizedSpan';

import DurationText from './durationText';
import LeftRightContent from './leftRightContent';
import OpenCloseTime from './openCloseTime';
import ReadMore from './readMore';
import TourDetails from './tourDetails';

const CtaTourCard = styled.div`
	display: flex;
	flex: 1;

	.cvr-boosters {
		display: flex;
		flex-direction: column;
		flex: 2;
	}

	.cta {
		display: flex;
		padding: 0.5em 1em;
		justify-content: center;
		align-items: center;
		color: ${colors.WHITE};
		font-weight: 900;
		box-shadow: 0 1px 2px 0 rgba(162, 162, 162, 0.23);
		background: ${colors.PURPS};
	}
`;

type Props = {
	id: string;
	tour: any;
	inventory: any;
	isAvailable: boolean;
	tourId: string;
	variantId: string;
	nextAvailable: string;
	nextAvailableJsDate?: string;
	onTourItemClick: (...args: any[]) => any;
	inventoryStructure: string;
	selectedDate?: string;
	getNextAvailableDate?: (...args: any[]) => any;
	onClickClosestAvailableDate?: (...args: any[]) => any;
};

class TourItem extends React.Component<Props> {
	onClick = (e: any) => {
		// On anchor tag click return early
		if (e.target.tagName === 'A') return;
		const {
			tourId,
			variantId,
			isAvailable,
			onTourItemClick,
			inventory: { startTime, startDate },
		} = this.props;
		if (isAvailable)
			onTourItemClick(tourId, variantId, startDate, startTime);
	};

	getSchedule() {
		// Todo: Rewrite this properly once the PRD is final
		const { tour, inventory, inventoryStructure } = this.props;
		if (!tour.length || !inventory.length) {
			return null;
		}
		const { startTime, endTime, duration } = getSchedule(tour, inventory);
		const inventoryType = getInventoryType(tour);
		if (
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION &&
			inventoryStructure === INVENTORY_STRUCTURE.MD_Mt_MT
		) {
			return (
				<DurationText
					duration={duration}
					inventoryType={inventoryType}
				/>
			);
		} else if (
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION &&
			inventoryStructure === INVENTORY_STRUCTURE.MD_Mt_MT
		) {
			return (
				<OpenCloseTime
					// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'st... Remove this comment to see the full error message
					startTime={startTime}
					// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'st... Remove this comment to see the full error message
					endTime={endTime}
					inventoryType={inventoryType}
				/>
			);
		} else if (
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION &&
			inventoryStructure === INVENTORY_STRUCTURE.MD_Mt_MT
		) {
			return (
				<div>
					<OpenCloseTime
						// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'st... Remove this comment to see the full error message
						startTime={startTime}
						// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'st... Remove this comment to see the full error message
						endTime={endTime}
						inventoryType={inventoryType}
					/>
					<DurationText
						duration={duration}
						inventoryType={inventoryType}
					/>
				</div>
			);
		} else if (
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION &&
			inventoryStructure === INVENTORY_STRUCTURE.MD_Mt_MT
		) {
			return (
				<div>
					<OpenCloseTime
						// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'st... Remove this comment to see the full error message
						startTime={startTime}
						// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'st... Remove this comment to see the full error message
						endTime={endTime}
						inventoryType={inventoryType}
					/>
				</div>
			);
		} else if (isSingleTimeMultiTourProduct(inventoryStructure)) {
			const showStartTimeInfo =
				inventoryType ===
					INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION ||
				inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION;
			return (
				<TourDetails
					tour={tour}
					inventory={inventory}
					inventoryStructure={inventoryStructure}
					showStartTimeInfo={showStartTimeInfo}
				/>
			);
		}
		return null;
	}

	getPriceInfo = () => (
		<div className='info-price-wrapper'>
			<div className='info'>
				<div className='name m-b-10'>
					<span className='ff-b-600 fs-16 c-gray'>
						{this.props.tour?.variantName}
					</span>
				</div>
			</div>
			<div className='price-wrapper'>
				<FromPrice
					tourId={this.props.tourId}
					inventory={this.props.inventory}
				/>
			</div>
		</div>
	);

	getTourDesc = (info: any, shouldLineClamp: any) =>
		info ? (
			<div className='desc m-b-10 ff-r-300 fs-14'>
				<br />
				<span className='b-600  m-t-20 fs-14 c-gray'>
					<ReadMore lineClamp={3} shouldLineClamp={shouldLineClamp}>
						<DangerousHTML
							html={`${info.replace(/\r\n/g, '<br>')}`}
						/>
					</ReadMore>
				</span>
			</div>
		) : null;

	getBoosters = () => <div className='cvr-boosters' />;

	// handling the non Available Tour by setting the next available date.
	handleNonAvailableTour = () => {
		const {
			getNextAvailableDate,
			selectedDate,
			id,
			nextAvailableJsDate,
			onClickClosestAvailableDate,
		} = this.props;
		trackEvent({
			eventName: 'Next Availability Clicked',
			tourGroupId: id,
		});
		if (selectedDate !== nextAvailableJsDate) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onClickClosestAvailableDate(true);
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			getNextAvailableDate({ id, date: nextAvailableJsDate });
		}
	};

	render() {
		const { tour, isAvailable, nextAvailable } = this.props;
		const { variantInfo, variantName: name } = tour;
		const shouldLineClamp = variantInfo?.length > 100;

		return (
			<div
				className={
					isAvailable
						? 'tour-item-wrapper is-available'
						: 'tour-item-wrapper is-unavailable'
				}
			>
				<div
					className='tour-item-content notranslate p-lr-16 p-tb-20 m-b-20'
					onClick={this.onClick}
				>
					{isAvailable ? (
						<div className='available-item-content'>
							{this.getPriceInfo()}
							{this.getTourDesc(variantInfo, shouldLineClamp)}
							{this.getSchedule()}
							<CtaTourCard className='cta-tour-card'>
								{this.getBoosters()}
								<div className='cta'>
									{strings.CVRB.GET_TICKETS}
								</div>
							</CtaTourCard>
						</div>
					) : (
						<div
							className='unavailable-item-content'
							onClick={(this as any).onUnavailableClick}
						>
							<LeftRightContent
								left={
									<div className='name'>
										<span className='ff-b-500 fs-16 c-gray-light'>
											{name}
										</span>
									</div>
								}
								right={
									<div>
										<div
											className='next-available'
											onClick={
												nextAvailable
													? this
															.handleNonAvailableTour
													: undefined
											}
										>
											<span className='fs-11 c-gray'>
												{nextAvailable ? (
													<LSpan>
														{
															strings.VPVI_NEXT_AVAIL
														}{' '}
														<br />
														<span className='fs-12 cyan ff-b-500'>
															{nextAvailable}
														</span>
													</LSpan>
												) : (
													strings.CMN_UNAVAILABLE
												)}
											</span>
										</div>
									</div>
								}
							/>
						</div>
					)}
				</div>
			</div>
		);
	}
}

export default TourItem;
