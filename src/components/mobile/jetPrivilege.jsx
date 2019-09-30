import React from 'react';
import { Link } from 'react-router';
import PropTypes from 'prop-types';
import Image from 'Components/core/common/image';
import { strings } from 'Constants/strings';
import EnvUtils from 'Utils/envUtils';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

if (!EnvUtils.isServer()) {
	require('Less/mobile/jet-privilege.less');
}

const JetPrivilege = ({ orderId, email }) => (
	<div className='jet-mobile'>
		<div className='title'>
			<div className='left'>
				<LSpan>{strings.CP_JP.title}</LSpan>
			</div>
			<div className='right'>
				<Image
					className='jet-image'
					alt={'jet privilege'}
					url='https://cdn-imgix.headout.com/assets/images/views/JetPrivilge.png'
					width={100}
					height={20}
					render={true}
				/>
			</div>
		</div>
		<div className='center-text'>
			<LSpan>{strings.CP_JP.bonusDesc}</LSpan>
		</div>
		<Link
			className='actionable-button'
			to={`/jetprivilege/form?bookingId=${orderId}&email=${email}`}
			rel='noopener noreferrer'
			target='_blank'
		>
			<LSpan>{strings.CP_JP.earnNow}</LSpan>
		</Link>
	</div>
);

JetPrivilege.propTypes = {
	email: PropTypes.string.isRequired,
	orderId: PropTypes.number.isRequired,
};

export default JetPrivilege;
