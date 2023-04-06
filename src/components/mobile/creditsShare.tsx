import React from 'react';

import { EmojiHeartEyesSvg } from 'Assets/svg/product';

import LoginWrapper from '../common/loginWrapper';

type Props = {
    priceString?: string;
    user?: any;
};

const CreditsShare = ({ priceString, user }: Props) => {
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

export default CreditsShare;
