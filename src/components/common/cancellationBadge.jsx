import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import { CancellationBadgeSvg } from 'Assets/svg/mobile/bookingPage';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { DEFAULT_CANCELLATION_HOURS } from 'Constants/constants';

const CancellationBadge = ({ product }) => {
	const { cancellation } = product;
	const isFreeCancellation =
		cancellation?.includes('Free') ||
		cancellation?.includes('Super Flexible');
	let shouldShowBadge = !!cancellation && isFreeCancellation();

	if (!shouldShowBadge) return null;

	const wordList = cancellation?.replace(/\n/g, ' ')?.split(' ');
	const indexOfHours = wordList?.indexOf('hours');

	if (indexOfHours < 0)
		return strings.formatString(
			strings.NUMBER_OF_HOURS,
			DEFAULT_CANCELLATION_HOURS,
		);

	const cancellationTerms = `${wordList[indexOfHours - 1]} ${
		wordList[indexOfHours]
	}`;

	return (
		<div className='cancellation-badge-container'>
			<div className='badge'>
				<CancellationBadgeSvg />
			</div>
			<div className='content'>
				<LSpan className='title'>{strings.HD_CHANGE_PLANS}</LSpan>
				<LSpan className='description'>
					{strings.formatString(
						strings.HD_FREE_CANCELLATION,
						cancellationTerms,
					)}
				</LSpan>
			</div>
		</div>
	);
};

CancellationBadge.propTypes = {
	product: PropTypes.object.isRequired,
};

export default CancellationBadge;
