import React from 'react';
import EmbedSvg from 'Components/core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';

const AskForLogin = () => {
	const productSvg = require('../../../static/svg/product.svg');
	return (
		<div className='ask-for-login-wrapper'>
			<div className='ask-for-login-content'>
				<div className='ask-for-login'>
					<EmbedSvg
						className='money-svg'
						path={productSvg}
						symbolID='money-illustration'
					/>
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
