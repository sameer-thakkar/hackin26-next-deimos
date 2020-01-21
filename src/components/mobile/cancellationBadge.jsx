/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';
/* Comps */
import EmbedSvg from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';

class CancellationBadge extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
	};

	constructor(props) {
		super(props);
		this.bookingFlowSvgs = require('../../../static/svg/mobile/booking-page.svg');
	}

	componentDidMount() {
		const { cancellation } = this.props.product;
		this.shouldShowBadge =
			!!cancellation && this.isFreeCancellation(this.props.product);
		if (this.shouldShowBadge) {
			this.cancellationTerms = this.findCancellationTerms(cancellation);
		}
	}
	findCancellationTerms(cancellation) {
		const words = cancellation.replace(/\n/g, ' ').split(' ');
		const indexOfHours = words.indexOf('hours');
		if (indexOfHours < 0) {
			return '48 hours';
		}
		return `${words[indexOfHours - 1]} ${words[indexOfHours]}`;
	}
	isFreeCancellation({ cancellation }) {
		return (
			cancellation.includes('Free') ||
			cancellation.includes('Super Flexible')
		);
	}
	render() {
		if (!this.shouldShowBadge) {
			return null;
		}
		return (
			<div className='cancellation-badge-container'>
				<div className='badge'>
					<EmbedSvg
						path={this.bookingFlowSvgs}
						symbolID='cancellation-badge'
					/>
				</div>
				<div className='content'>
					<span className='title'>{strings.HD_CHANGE_PLANS}</span>
					<span className='description'>
						{strings.formatString(
							strings.HD_FREE_CANCELLATION,
							this.cancellationTerms,
						)}
					</span>
				</div>
			</div>
		);
	}
}

export default CancellationBadge;
