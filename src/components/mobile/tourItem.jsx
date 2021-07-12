import React from 'react';
import PropTypes from 'prop-types';
import LeftRightContent from './leftRightContent';
import FromPrice from 'Containers/mobile/fromPrice';
import DangerousHTML from '../common/dangerousHTML';
import ReadMore from './readMore';
import DurationText from './durationText';
import OpenCloseTime from './openCloseTime';
import TourDetails from './tourDetails';
import LSpan from '../common/localizedTags/localizedSpan';
import {
	getInventoryType,
	getSchedule,
	isSingleTimeMultiTourProduct,
} from 'Utils/bookingFlowUtils';
import { INVENTORY_STRUCTURE, INVENTORY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';
import { trackEvent } from 'Utils/analytics';

class TourItem extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		tour: PropTypes.object.isRequired,
		inventory: PropTypes.object.isRequired,
		isAvailable: PropTypes.bool.isRequired,
		tourId: PropTypes.string.isRequired,
		variantId: PropTypes.string.isRequired,
		nextAvailable: PropTypes.string.isRequired,
		nextAvailableJsDate: PropTypes.string,
		onTourItemClick: PropTypes.func.isRequired,
		inventoryStructure: PropTypes.string.isRequired,
		selectedDate: PropTypes.string,
		getNextAvailableDate: PropTypes.func,
		onClickNextAvailableDate: PropTypes.func,
		showFreeAGContent: PropTypes.boolean,
	};

	onClick = e => {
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
		if (!tour.size || !inventory.size) {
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
					startTime={startTime}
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
						startTime={startTime}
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
						startTime={startTime}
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
						{this.props.tour?.get('variantName')}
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

	getTourDesc = (info, shouldLineClamp) =>
		info ? (
			<div className='desc m-b-10 ff-r-300 fs-14'>
				<hr className='separator' />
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
			onClickNextAvailableDate,
		} = this.props;
		trackEvent({
			eventName: 'Next Availability Clicked',
			tourGroupId: id,
		});
		if (selectedDate !== nextAvailableJsDate) {
			onClickNextAvailableDate(true);
			getNextAvailableDate({ id, date: nextAvailableJsDate });
		}
	};

	render() {
		const {
			tour,
			isAvailable,
			nextAvailable,
			showFreeAGContent,
		} = this.props;
		const { variantInfo: tempVariantInfo, variantName: name } = tour;
		const variantInfo = showFreeAGContent
			? `- ${strings.VPVI_FREE_AUDIOGUIDE}<br/>${tempVariantInfo}`
			: tempVariantInfo;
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
							<div className='cta-tour-card'>
								{this.getBoosters()}
								<div className='cta'>
									{strings.CVRB.GET_TICKETS}
								</div>
							</div>
						</div>
					) : (
						<div
							className='unavailable-item-content'
							onClick={this.onUnavailableClick}
						>
							<LeftRightContent
								left={
									<div className='name'>
										<span className='ff-b-600 fs-16 c-gray-light'>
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
													: null
											}
										>
											<span className='fs-11 c-gray'>
												{nextAvailable ? (
													<LSpan>
														{
															strings.VPVI_NEXT_AVAIL
														}{' '}
														<br />
														<span className='fs-12 cyan ff-b-600'>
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
