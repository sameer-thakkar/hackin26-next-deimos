import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from 'Components/core/common/embedSVG';
import LoginWrapper from 'Components/common/loginWrapper';

const CreditsShare = ({ priceString, user }) => {
	const productSvg = require('../../../static/svg/product.svg');
	return (
		<div className='credits-share-wrapper'>
			<div className='credits-share'>
				<div className='credits-share-text-wrapper'>
					<div className='credits-share-heading'>
						Want Headout credits?
						<EmbedSvg
							className='emoji-svg'
							path={productSvg}
							symbolID='emoji-heart-eyes'
						/>
					</div>
					<div className='credits-share-text'>{`Invite friends and earn ${priceString} when they make their first booking with us.`}</div>
				</div>
				<LoginWrapper user={user} />
			</div>
		</div>
	);
};

CreditsShare.propTypes = {
	priceString: PropTypes.string.isRequired,
	user: PropTypes.object,
};

export default CreditsShare;
