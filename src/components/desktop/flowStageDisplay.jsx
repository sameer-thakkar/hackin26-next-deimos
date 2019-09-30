import React from 'react';
import PropTypes from 'prop-types';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

const STAGES = {
	PRODUCT: {
		name: 'PRODUCT',
		number: 1,
	},
	TICKETS: {
		name: 'TICKETS',
		number: 2,
	},
	PAY: {
		name: 'PAY',
		number: 3,
	},
};

class FlowStageDisplay extends React.PureComponent {
	static propTypes = {
		tourId: PropTypes.number.isRequired,
		productName: PropTypes.string.isRequired,
		location: PropTypes.object.isRequired,
	};

	getStage = () => {
		const pathArray = this.props.location.pathname.split('/');
		return pathArray[pathArray.length - 1];
	};

	getCurrentStage = () => {
		const stage = this.getStage();
		switch (stage) {
			case BOOKING_FLOW_STAGE.SVG_SELECT:
			case BOOKING_FLOW_STAGE.SVG_VARIANT:
				return STAGES.TICKETS;
			case BOOKING_FLOW_STAGE.SVG_CHECKOUT:
			case BOOKING_FLOW_STAGE.SVG_CHECKOUT_OLD:
				return STAGES.PAY;
			default:
				return STAGES.TICKETS;
		}
	};

	render() {
		const { productName } = this.props;
		const currentStage = this.getCurrentStage();
		return (
			<div className='flow-stage-display-wrapper'>
				<div
					// onClick={() => {
					// 	browserHistory.replace(`/tour/${this.props.tourId}`);
					// }}
					className={[
						'product step',
						currentStage.name === 'PRODUCT' ? 'active' : '',
					]
						.filter(x => !!x)
						.join(' ')}
				>
					<span className='num'>1</span>
					<span>{productName}</span>
				</div>
				<div className='dotted-partition' />
				<div
					className={[
						'tickets step',
						currentStage.name === 'TICKETS' ? 'active' : '',
					]
						.filter(x => !!x)
						.join(' ')}
				>
					<span className='num'>2</span>
					<LSpan>{strings.TICKETS}</LSpan>
				</div>
				<div className='dotted-partition' />
				<div
					className={[
						'pay step',
						currentStage.name === 'PAY' ? 'active' : '',
						currentStage.name === 'TICKETS' ? 'inactive' : '',
					]
						.filter(x => !!x)
						.join(' ')}
				>
					<span className='num'>3</span>
					<LSpan>{strings.PAY_AND_CONFIRM}</LSpan>
				</div>
			</div>
		);
	}
}

export default FlowStageDisplay;
