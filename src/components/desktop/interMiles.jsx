import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import Image from '../core/common/image';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

const InterMiles = ({ orderId, email }) => (
	<div className='intermiles-desktop'>
		<div className='left'>
			<div className='image-top'>
				<Image
					className='intermiles-image'
					alt={'InterMiles'}
					url='https://cdn-imgix.headout.com/assets/images/views/external-branding/InterMiles/intermiles.png'
					width={180}
					height={30}
					render={true}
				/>
			</div>
			<div className='title'>
				<LSpan>{strings.INTERMILES.title}</LSpan>
			</div>
			<div className='bottom-text'>
				<LSpan>{strings.INTERMILES.bonusDesc}</LSpan>
			</div>
		</div>
		<div className='right'>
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
	</div>
);

InterMiles.propTypes = {
	email: PropTypes.string.isRequired,
	orderId: PropTypes.number.isRequired,
};

export default InterMiles;
