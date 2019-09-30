import React from 'react';
import PropTypes from 'prop-types';
import LoginWrapper from 'Components/common/loginWrapper';

const CreditsMoreLoggedOut = ({ priceString, user }) => (
	<div className='credits-more-wrapper'>
		<div className='credits-more clearfix'>
			<div className='credits-more-wrapper-3'>
				<div className='credits-more-heading'>
					We’ve got {priceString} in free credits waiting for you.
				</div>
				<div className='credits-more-desc'>{`Give your friends $10 off their first Headout experience and get ${priceString}
					off your next booking after they book. Share love, get love!`}</div>
			</div>
			<LoginWrapper user={user} />
		</div>
	</div>
);

CreditsMoreLoggedOut.propTypes = {
	priceString: PropTypes.string.isRequired,
	user: PropTypes.object,
};

export default CreditsMoreLoggedOut;
