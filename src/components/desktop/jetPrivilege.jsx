import React from 'react';
import { Link } from 'react-router';
import PropTypes from 'prop-types';
import Image from '../core/common/image';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

const JetPrivilege = ({ orderId, email }) => (
	<div className='jet-desktop'>
		<div className='left'>
			<div className='image-top'>
				<Image
					className='jet-image'
					alt={'jet privilege'}
					url='https://cdn-imgix.headout.com/assets/images/views/JetPrivilge.png'
					width={166}
					height={33}
					render={true}
				/>
			</div>
			<div className='title'>
				<LSpan>{strings.CP_JP.title}</LSpan>
			</div>
			<div className='bottom-text'>
				<LSpan>{strings.CP_JP.bonusDesc}</LSpan>
			</div>
		</div>
		<div className='right'>
			<Link
				className='actionable-button'
				to={`/jetprivilege/form?bookingId=${orderId}&email=${email}`}
				rel='noopener noreferrer'
				target='_blank'
			>
				<LSpan>{strings.CP_JP.earnNow}</LSpan>
			</Link>
		</div>
	</div>
);

JetPrivilege.propTypes = {
	email: PropTypes.string.isRequired,
	orderId: PropTypes.number.isRequired,
};

export default JetPrivilege;
