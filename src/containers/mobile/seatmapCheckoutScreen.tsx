import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import { BrandLoader } from 'Components/common/brandLoader';
import SeatmapCheckout from 'Components/mobile/seatmapCheckout';

import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import { read } from 'Utils/localStorageUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import { getIsApplied } from 'Utils/promoUtils';

import { BOOKING_FLOW_STAGE, POST_CHECKOUT_STAGES } from 'Constants/constants';

function propsGetterWrapper(WrappedComponent: any) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string,
			pricing: PropTypes.object,
			booking: PropTypes.object,
			onPromoCodeInputChange: PropTypes.func,
			onPeopleChange: PropTypes.func,
			onDateChange: PropTypes.func,
			onStageChange: PropTypes.func,
			product: PropTypes.object,
			location: PropTypes.object,
			user: PropTypes.object,
			onUserNameComplete: PropTypes.func,
			onPromoCodeApply: PropTypes.func,
			onUserDetailsChange: PropTypes.func,
			currentCity: PropTypes.string,
			seatMap: PropTypes.object,
			paymentCard: PropTypes.object,
		};

		state = { autoApplied: false };

		componentDidMount() {
			this.triggerStageChange();
		}

		componentDidUpdate() {
			this.triggerStageChange();
			const urgencyBannerInfoFromStore = read('@UrgencyBanner');
			const { c: urgencyBannerCoupon } = urgencyBannerInfoFromStore ?? {};
			const { autoApplied } = this.state;
			const {
				campaignDetails,
				user,
				breakup,
				booking,
				onSetPromoCode,
				onPromoCodeApply,
			} = this.props as any;
			const isApplied = getIsApplied(booking);
			const { id } = booking;
			if (
				!urgencyBannerCoupon &&
				campaignDetails?.discountInfo &&
				campaignDetails?.autoApplied &&
				!!user &&
				breakup &&
				!autoApplied &&
				!isApplied
			) {
				this.setState({ autoApplied: true }, () => {
					onSetPromoCode(campaignDetails.discountInfo.discountCode);
					onPromoCodeApply({ id, booking });
				});
			}
		}

		onDateChange = (date: any) => {
			const {
				// @ts-expect-error TS(2339): Property 'onDateChange' does not exist on type 'Re... Remove this comment to see the full error message
				onDateChange,
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
			} = this.props;
			onDateChange({ id, date });
		};

		onPeopleChange = (people: any) => {
			// @ts-expect-error TS(2339): Property 'onPeopleChange' does not exist on type '... Remove this comment to see the full error message
			const { onPeopleChange, product, pricing } = this.props;
			const { id } = product;
			onPeopleChange({ id, pricing, people });
		};

		onStageChange = () => {
			// @ts-expect-error TS(2339): Property 'onStageChange' does not exist on type 'R... Remove this comment to see the full error message
			const { onStageChange, product } = this.props;
			const { id } = product;
			onStageChange({ id, stage: BOOKING_FLOW_STAGE.CONFIRMATION });
		};

		getWrappedComponent = () => (
			<WrappedComponent
				{...this.props}
				onDateChange={this.onDateChange}
				onPeopleChange={this.onPeopleChange}
				onStageChange={this.onStageChange}
			/>
		);

		triggerStageChange = () => {
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			const { booking, instantCheckout } = this.props;
			const { stage, bookingResponse } = booking;
			if (this.hasStageChanged(stage)) {
				const { secureId } = bookingResponse;
				bookingFlowPush({
					stage,
					key: secureId,
					trackConversion: true,
					instantCheckout,
				});
			}
		};

		hasStageChanged = (stage: any) => POST_CHECKOUT_STAGES.includes(stage);

		render() {
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			const { booking } = this.props;
			const { stage } = booking;
			if (this.hasStageChanged(stage)) {
				return <BrandLoader isLoading />;
			}
			return this.getWrappedComponent();
		}
	}
	return withRouter(
		connect(mapStateToProps, mapDispatchToProps)(PropsGetterComponent),
	);
}

const SeatmapCheckoutScreen = propsGetterWrapper(SeatmapCheckout);

export default SeatmapCheckoutScreen;
