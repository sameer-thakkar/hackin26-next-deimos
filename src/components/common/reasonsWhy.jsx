import React from 'react';
import PropTypes from 'prop-types';
import EmbedSVG from '../core/common/embedSVG';

class ReasonsWhySection extends React.PureComponent {
	static propTypes = {
		mobile: PropTypes.bool,
	};

	static defaultProps = {
		mobile: false,
	};

	constructor(props) {
		super(props);
		this.svg = require('../../../static/svg/rc-invite.svg');
	}

	render() {
		const { mobile } = this.props;
		return (
			<div className='reasons-why-wrapper'>
				<div className='reasons-why-container'>
					<EmbedSVG path={this.svg} symbolID='reason-one' />
					<div className='reasons-why-title'>
						Best Price Guarantee
					</div>
					{mobile ? null : (
						<div className='reasons-why-text'>
							Enjoy exclusive access to the lowest prices at last
							minute availability.
						</div>
					)}
				</div>
				<div className='reasons-why-container'>
					<EmbedSVG path={this.svg} symbolID='reason-two' />
					<div className='reasons-why-title'>
						Handpicked Experiences
					</div>
					{mobile ? null : (
						<div className='reasons-why-text'>
							From hidden gems to favorite hotspots, discover the
							city’s best.
						</div>
					)}
				</div>
				<div className='reasons-why-container'>
					<EmbedSVG path={this.svg} symbolID='reason-three' />
					<div className='reasons-why-title'>24x7 Help Center</div>
					{mobile ? null : (
						<div className='reasons-why-text'>
							Have a question? Live chat with our local experts
							anywhere, anytime.{' '}
						</div>
					)}
				</div>
			</div>
		);
	}
}

export default ReasonsWhySection;
