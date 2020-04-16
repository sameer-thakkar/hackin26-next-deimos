import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import Image from 'Components/core/common/image';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

// if (!EnvUtils.isServer()) {
// 	require('Less/mobile/intermiles.less');
// }

const InterMiles = ({ orderId, email }) => (
	<div className='jet-mobile'>
		<div className='title'>
			<div className='left'>
				<LSpan>{strings.INTERMILES.title}</LSpan>
			</div>
			<div className='right'>
				<Image
					className='intermiles-image'
					alt={'InterMiles'}
					url='https://cdn-imgix.headout.com/assets/images/views/external-branding/InterMiles/intermiles.png'
					width={90}
					height={15}
					render={true}
				/>
			</div>
		</div>
		<div className='center-text'>
			<LSpan>{strings.INTERMILES.bonusDesc}</LSpan>
		</div>
		<Link
			className='actionable-button'
			href={`/intermiles/form?bookingId=${orderId}&email=${email}`}
			rel='noopener noreferrer'
			target='_blank'
		>
			<a className='actionable-button'>
				<LSpan>{strings.INTERMILES.earnNow}</LSpan>
			</a>
		</Link>
	</div>
);

InterMiles.propTypes = {
	email: PropTypes.string.isRequired,
	orderId: PropTypes.number.isRequired,
};

export default InterMiles;
