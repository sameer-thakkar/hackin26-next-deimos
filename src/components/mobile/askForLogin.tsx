import React from 'react';

import { MoneyIllustrationSvg } from 'Assets/svg/product';

import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';
import LoginWrapper from '../common/loginWrapper';

const AskForLogin = () => {
	return (
		<div className='ask-for-login-wrapper'>
			<div className='ask-for-login-content'>
				<div className='ask-for-login'>
					<MoneyIllustrationSvg className='money-svg' />
					<div className='login-features'>
						<LSpan>{strings.CNF_CONTINUE.DESCRIPTION}</LSpan>
					</div>
				</div>
				<LoginWrapper />
			</div>
		</div>
	);
};

export default AskForLogin;
