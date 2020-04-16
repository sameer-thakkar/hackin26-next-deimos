import React from 'react';
import PropTypes from 'prop-types';
import VariantCardPrice from './variantCardPrice';
import DangerousHTML from '../core/common/dangerousHTML';
import EmbedSVG from '../core/common/embedSVG';
import ReadMore from '../mobile/readMore';
import Button from '../core/common/button';
import VariantSchedule from './variantSchedule';
import LSpan from '../core/common/localizedTags/localizedSpan';
import Conditional from '../core/common/conditional';
import { isFlexiStart } from 'Utils/bookingFlowUtils';
import { strings } from 'Constants/strings';
import { FLEXIBLE_START_TIME } from 'Constants/constants';
import BookingPageSvg from 'Static/svg/desktop/booking-page';
import Analytics from 'Utils/analytics';

class VariantItem extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		tour: PropTypes.object.isRequired,
		inventory: PropTypes.object, // can be null also
		isAvailable: PropTypes.bool.isRequired,
		variantId: PropTypes.string.isRequired,
		nextAvailable: PropTypes.object,
		currency: PropTypes.object.isRequired,
		priceProfileMap: PropTypes.object.isRequired,
		onVariantItemClick: PropTypes.func.isRequired,
		customStyle: PropTypes.object.isRequired,
		selectedDate: PropTypes.string.isRequired,
		selectedTime: PropTypes.string.isRequired,
		setNextAvailableTime: PropTypes.func,
		setNextAvailableDate: PropTypes.func,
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

	onClick = () => {
		const {
			variantId,
			isAvailable,
			inventory: { startTime },
			onVariantItemClick,
		} = this.props;
		if (isAvailable) onVariantItemClick(variantId, startTime);
	};

	/* Returning null inside div to align the duration in case no variant info is present, 1866 */
	getVariantDesc = (variantInfo, shouldLineClamp) => (
		<div className='desc'>
			{variantInfo ? (
				<span>
					<ReadMore lineClamp={6} shouldLineClamp={shouldLineClamp}>
						<DangerousHTML
							html={`${variantInfo.replace(/\r\n/g, '<br>')}`}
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
				onClick={() => this.handleNonAvailableVariant(isFlexi)}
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

	// Clicking on the non-available variant will set the next available date and time
	handleNonAvailableVariant = isFlexi => {
		const {
			id,
			selectedDate,
			setNextAvailableDate,
			setNextAvailableTime,
			nextAvailable,
		} = this.props;
		const { nextAvailableJsDate, nextAvailableJsTime } = nextAvailable;
		Analytics.trackEvent({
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
		} = this.props;
		const { variantInfo, name } = tour;
		const shouldLineClamp = variantInfo ? variantInfo.length > 200 : false;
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
				className={`variant-item-wrapper ${
					isAvailable ? 'is-available' : 'is-unavailable'
				}`}
				onClick={isAvailable ? this.onClick : null}
			>
				<div className='variant-item-content p-lr-16 p-tb-20 m-b-20'>
					<div className='content'>
						<div className='top-section'>
							<div className='name'>
								<span>{name}</span>
							</div>
							<div className='top-bottom'>
								<div className='price-spacing'>
									{inventory ? (
										<VariantCardPrice
											inventory={inventory}
											currency={currency}
											priceProfileMap={priceProfileMap}
										/>
									) : null}
								</div>

								{isAvailable &&
								!customStyle.limitedSeats &&
								customStyle.isSomeVariantUnavailable ? (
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
												<EmbedSVG
													path={BookingPageSvg}
													symbolID='bolt-icon'
												/>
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
							<VariantSchedule
								tour={tour}
								inventory={inventory}
							/>
							{this.getVariantDesc(variantInfo, shouldLineClamp)}
						</div>
						<Conditional if={isAvailable}>
							<div className='button-wrapper'>
								<Button styleClassName='variant-button variant-select-button'>
									<LSpan>{strings.CMN_SELECT}</LSpan>
									<EmbedSVG
										path={BookingPageSvg}
										symbolID='chevron-red'
										className='chevron-red'
									/>
									<EmbedSVG
										path={BookingPageSvg}
										symbolID='chevron-white'
										className='chevron-white'
									/>
								</Button>
							</div>
						</Conditional>
						<Conditional if={!isAvailable}>
							{nextAvailableText}
						</Conditional>
						<Conditional if={!isAvailable}>
							<div className='button-wrapper'>
								<Button styleClassName='variant-button variant-unavailable-button'>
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

export default VariantItem;
