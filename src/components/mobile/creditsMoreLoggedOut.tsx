import React from 'react';

import LoginWrapper from '../common/loginWrapper';

type Props = {
    priceString?: string;
    user?: any;
};

const CreditsMoreLoggedOut = ({ priceString, user }: Props) => (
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

export default CreditsMoreLoggedOut;
