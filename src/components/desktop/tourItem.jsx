import React from 'react';
import PropTypes from 'prop-types';
import TourCardPrice from './tourCardPrice';
import DangerousHTML from '../common/dangerousHTML';
import ReadMore from '../mobile/readMore';
import Button from '../common/button';
import TourSchedule from './tourSchedule';
import LSpan from '../common/localizedTags/localizedSpan';
import Conditional from '../common/conditional';
import { isFlexiStart } from 'Utils/bookingFlowUtils';
import { strings } from 'Constants/strings';
import { FLEXIBLE_START_TIME } from 'Constants/constants';
import { trackEvent } from 'Utils/analytics';
import {
	BoltIconSvg,
	ChevronRedSvg,
	ChevronWhiteSvg,
} from 'Assets/svg/desktop/bookingPage';

class TourItem extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		tour: PropTypes.object.isRequired,
		inventory: PropTypes.object, // can be null also
		isAvailable: PropTypes.bool.isRequired,
		tourId: PropTypes.string.isRequired,
		variantId: PropTypes.string.isRequired,
		nextAvailable: PropTypes.object,
		currency: PropTypes.object.isRequired,
		priceProfileMap: PropTypes.object.isRequired,
		onTourItemClick: PropTypes.func.isRequired,
		customStyle: PropTypes.object.isRequired,
		selectedDate: PropTypes.string.isRequired,
		selectedTime: PropTypes.string.isRequired,
		setNextAvailableTime: PropTypes.func,
		setNextAvailableDate: PropTypes.func,
		showFreeAGContent: PropTypes.boolean,
	};

	state = {
		shouldSetNextAvailableTime: false,
		nextAvailableTime: null,
	};

	componentDidUpdate(prevProps) {
		const { selectedDate, setNextAvailableTime, id } = this.props;
		const { nextAvailableTime, shouldSetNextAvailableTime } = this.state;
		if (
			shouldSetNextAvailableTime &&
			prevProps.selectedDate !== selectedDate
		) {
			setNextAvailableTime({ id, time: nextAvailableTime });
			this.setState({
				shouldSetNextAvailableTime: false,
				nextAvailableTime: null,
			});
		}
	}

	onClick = e => {
		// On anchor tag click return early
		if (e.target.tagName === 'A') return;
		const {
			tourId,
			variantId,
			isAvailable,
			inventory: { startTime, startDate },
			onTourItemClick,
		} = this.props;
		if (isAvailable)
			onTourItemClick(tourId, variantId, startTime, startDate);
	};

	/* Returning null inside div to align the duration in case no tour info is present, 1866 */
	getTourDesc = (info, shouldLineClamp) => (
		<div className='desc'>
			{info ? (
				<span>
					<ReadMore lineClamp={6} shouldLineClamp={shouldLineClamp}>
						<DangerousHTML
							html={`${info.replace(/\r\n/g, '<br>')}`}
						/>
					</ReadMore>
				</span>
			) : null}
		</div>
	);

	getNextAvailableText = (nextAvailable, isFlexi) =>
		nextAvailable &&
		nextAvailable.nextAvailableDate &&
		nextAvailable.nextAvailableTime ? (
			<div
				className='next-available'
				onClick={() => this.handleNonAvailableTour(isFlexi)}
			>
				<div className='text-copy'>
					<LSpan>{strings.VPVI_NEXT_AVAIL}</LSpan>
				</div>
				<div className='exact-time'>
					<LSpan>
						{isFlexi
							? `${nextAvailable.nextAvailableDate}, ${strings.VPVI_FLEX_ENTRY} →`
							: `${nextAvailable.nextAvailableDate} ${nextAvailable.nextAvailableTime} →`}
					</LSpan>
				</div>
			</div>
		) : null;

	// Clicking on the non-available tour will set the next available date and time
	handleNonAvailableTour = isFlexi => {
		const {
			id,
			selectedDate,
			setNextAvailableDate,
			setNextAvailableTime,
			nextAvailable,
		} = this.props;
		const { nextAvailableJsDate, nextAvailableJsTime } = nextAvailable;
		trackEvent({
			eventName: 'Next Availability Clicked',
			tourGroupId: id,
		});
		if (selectedDate !== nextAvailableJsDate) {
			setNextAvailableDate({ id, date: nextAvailableJsDate });
			this.setState({
				shouldSetNextAvailableTime: true,
				nextAvailableTime: isFlexi
					? FLEXIBLE_START_TIME
					: nextAvailableJsTime,
			});
		} else {
			setNextAvailableTime({
				id,
				time: isFlexi ? FLEXIBLE_START_TIME : nextAvailableJsTime,
			});
		}
	};

	render() {
		const {
			tour,
			isAvailable,
			inventory,
			customStyle,
			nextAvailable,
			currency,
			priceProfileMap,
			showFreeAGContent,
		} = this.props;
		const { variantInfo: tempVariantInfo, variantName: name } = tour;
		const variantInfo = showFreeAGContent
			? `- ${strings.VPVI_FREE_AUDIOGUIDE}<br/>${tempVariantInfo}`
			: tempVariantInfo;
		const shouldLineClamp = variantInfo?.length > 200;
		let remaining;
		let availability;
		if (inventory) {
			remaining = inventory.get('remaining');
			availability = inventory.get('availability');
		}
		const isFlexi = isFlexiStart(tour);
		const nextAvailableText = this.getNextAvailableText(
			nextAvailable,
			isFlexi,
		);

		return (
			<div
				className={`tour-item-wrapper ${
					isAvailable ? 'is-available' : 'is-unavailable'
				}`}
				onClick={isAvailable ? this.onClick : null}
			>
				<div className='tour-item-content p-lr-16 p-tb-20 m-b-20'>
					<div className='content'>
						<div className='top-section'>
							<div className='name'>
								<span>{name}</span>
							</div>
							<div className='top-bottom'>
								<div className='price-spacing'>
									{inventory ? (
										<TourCardPrice
											inventory={inventory}
											currency={currency}
											priceProfileMap={priceProfileMap}
										/>
									) : null}
								</div>

								{isAvailable &&
								!customStyle.limitedSeats &&
								customStyle.isSomeTourUnavailable ? (
									<div
										className='empty-space'
										style={{ height: '3em' }}
									/>
								) : null}

								{customStyle.limitedSeats && isAvailable ? (
									<div className='seats-left'>
										{remaining < 10 &&
										remaining > 0 &&
										availability === 'LIMITED' ? (
											<LSpan>
												<BoltIconSvg />
												{remaining === 1
													? strings.VPVI_TICKET_LEFT
													: strings.formatString(
															strings.VPVI_TICKETS_LEFT,
															remaining,
													  )}
											</LSpan>
										) : null}
									</div>
								) : null}
							</div>
						</div>
						<div className='center-section'>
							<TourSchedule tour={tour} inventory={inventory} />
							{this.getTourDesc(variantInfo, shouldLineClamp)}
						</div>
						<Conditional if={isAvailable}>
							<div className='button-wrapper'>
								<Button styleClassName='tour-button tour-select-button'>
									<LSpan>{strings.CMN_SELECT}</LSpan>
									<ChevronRedSvg className='chevron-red' />
									<ChevronWhiteSvg className='chevron-white' />
								</Button>
							</div>
						</Conditional>
						<Conditional if={!isAvailable}>
							{nextAvailableText}
						</Conditional>
						<Conditional if={!isAvailable}>
							<div className='button-wrapper'>
								<Button styleClassName='tour-button tour-unavailable-button'>
									{nextAvailableText
										? strings.CMN_UNAVAILABLE.toLocaleUpperCase()
										: strings.CMN_SOLD_OUT}
								</Button>
							</div>
						</Conditional>
					</div>
				</div>
			</div>
		);
	}
}

export default TourItem;
