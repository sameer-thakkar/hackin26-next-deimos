import React from 'react';
import PropTypes from 'prop-types';
import EmbedSVG from './embedSVG';
import { strings } from 'Constants/strings';
import LSpan from './localizedTags/localizedSpan';

class ReasonsWhySection extends React.PureComponent {
	static propTypes = {
		mobile: PropTypes.bool,
	};

	static defaultProps = {
		mobile: false,
	};

	constructor(props) {
		super(props);
		this.svg = require('Static/svg/rc-invite.svg');
	}

	render() {
		const { mobile } = this.props;
		return (
			<div className='reasons-why-wrapper'>
				<div className='reasons-why-container'>
					<EmbedSVG path={this.svg} symbolID='reason-one' />
					<div className='reasons-why-title'>
						<LSpan>
							{
								strings.REFERRAL_PAGE.REASONS_WHY
									.PRICE_GUARANTEE.TITLE
							}
						</LSpan>
					</div>
					{mobile ? null : (
						<div className='reasons-why-text'>
							<LSpan>
								{
									strings.REFERRAL_PAGE.REASONS_WHY
										.PRICE_GUARANTEE.DESCRIPTION
								}
							</LSpan>
						</div>
					)}
				</div>
				<div className='reasons-why-container'>
					<EmbedSVG path={this.svg} symbolID='reason-two' />
					<div className='reasons-why-title'>
						<LSpan>
							{
								strings.REFERRAL_PAGE.REASONS_WHY.EXPERIENCES
									.TITLE
							}
						</LSpan>
					</div>
					{mobile ? null : (
						<div className='reasons-why-text'>
							<LSpan>
								{
									strings.REFERRAL_PAGE.REASONS_WHY
										.EXPERIENCES.DESCRIPTION
								}
							</LSpan>
						</div>
					)}
				</div>
				<div className='reasons-why-container'>
					<EmbedSVG path={this.svg} symbolID='reason-three' />
					<div className='reasons-why-title'>
						<LSpan>
							{strings.REFERRAL_PAGE.REASONS_WHY.HELP.TITLE}
						</LSpan>
					</div>
					{mobile ? null : (
						<div className='reasons-why-text'>
							<LSpan>
								{
									strings.REFERRAL_PAGE.REASONS_WHY.HELP
										.DESCRIPTION
								}
							</LSpan>
						</div>
					)}
				</div>
			</div>
		);
	}
}

export default ReasonsWhySection;
