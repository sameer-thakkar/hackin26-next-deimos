import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from 'Components/core/common/embedSVG';
import ShareLink from 'Components/common/shareLink';
import UrlUtils from 'Utils/urlUtils';

class CreditsMore extends React.Component {
	constructor(props) {
		super(props);
		this.shareSvg = require('../../../static/svg/mobile/share.svg');
	}

	render() {
		/* eslint-disable max-len */
		const { priceString, url, productId } = this.props;
		return (
			<div className='credits-more-wrapper'>
				<div className='credits-more clearfix'>
					<div className='credits-more-wrapper-1'>
						<div className='credits-more-heading'>
							Greedy for more credits?
						</div>
						<div className='credits-more-desc'>{`Invite friends and earn ${priceString} when they make their first booking with us.`}</div>
					</div>
					<div className='credits-more-wrapper-2'>
						<div className='credits-more-social'>
							<a
								rel='noreferrer noopener'
								target='_blank'
								href='mailto:?subject=Join%20Headout%20and%20go%20out%20on%20an%20exprience%20now.&body=Hey%2C%20Headout%20gives%20you%20an%20easy%20way%20to%20be%20spontaneous%20and%20book%20experiences%20on%20the%20go%21%20Sign%20up%20now%20and%20get%20%2410%20off%20your%20first%20adventure.'
								className='block credits-more-email'
							>
								<div className='svg'>
									<EmbedSvg
										path={this.shareSvg}
										symbolID='email'
									/>
								</div>
								<div className='text'>Email</div>
							</a>
							<a
								rel='noreferrer noopener'
								target='_blank'
								href='sms:?body=Hey%2C%20Headout%20gives%20you%20an%20easy%20way%20to%20be%20spontaneous%20and%20book%20experiences%20on%20the%20go%21%20Sign%20up%20now%20and%20get%20%2410%20off%20your%20first%20adventure.'
								className='block credits-more-text'
							>
								<div className='svg'>
									<EmbedSvg
										path={this.shareSvg}
										symbolID='text'
									/>
								</div>
								<div className='text'>Text</div>
							</a>
							<a
								rel='noreferrer noopener'
								target='_blank'
								href='http://twitter.com/home?status=Hey, Headout gives you an easy way to be spontaneous and book experiences on the go! Sign up now and get $10 off your first adventure.'
								className='block credits-more-twitter'
							>
								<div className='svg'>
									<EmbedSvg
										path={this.shareSvg}
										symbolID='twitter'
									/>
								</div>
								<div className='text'>Twitter</div>
							</a>
						</div>
						<ShareLink
							url={`${UrlUtils.getBaseUrl()}${url}`}
							productId={productId}
						/>
					</div>
				</div>
			</div>
		);
	}
}

CreditsMore.propTypes = {
	priceString: PropTypes.string.isRequired,
	productId: PropTypes.number.isRequired,
	url: PropTypes.string.isRequired,
};

export default CreditsMore;
