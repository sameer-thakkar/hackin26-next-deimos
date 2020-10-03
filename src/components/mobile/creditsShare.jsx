import React from 'react';
import PropTypes from 'prop-types';
import LoginWrapper from '../common/loginWrapper';
import { EmojiHeartEyesSvg } from 'Assets/svg/product';

const CreditsShare = ({ priceString, user }) => {
	return (
		<div className='credits-share-wrapper'>
			<div className='credits-share'>
				<div className='credits-share-text-wrapper'>
					<div className='credits-share-heading'>
						Want Headout credits?
						<EmojiHeartEyesSvg className='emoji-svg' />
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
