import React from 'react';
import Link from 'next/link';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { OnlineGiftBoxSvg } from 'Assets/svg/feedPage';
import { ChevronRightSvg } from 'Assets/svg/feedPage/ChevronRightSvg';

import { strings } from 'Constants/strings';

const StayHomeGiftBanner = ({
    lang
}: any) => {
	return (
		<Link
			href={`${
				lang ? '/[lang]' : ''
			}/category/2503/digital-experiences-gifts`}
			as={`${
				lang ? `/${lang}` : ''
			}/category/2503/digital-experiences-gifts`}
		>
			<div className='stay-home-gift-banner'>
				<div className='content'>
					<LSpan className='heading'>
						{strings.CTP_STAY_AT_HOME_GIFT.title}
					</LSpan>
					<LSpan className='intro-text'>
						{strings.CTP_STAY_AT_HOME_GIFT.description}
					</LSpan>
					<div className='lets-gift'>
						<LSpan className='lets-gift-text'>
							{strings.CTP_STAY_AT_HOME_GIFT.CTA}
						</LSpan>
						<ChevronRightSvg />
					</div>
				</div>
				<div className='icon'>
					<OnlineGiftBoxSvg />
				</div>
			</div>
		</Link>
	);
};

export default StayHomeGiftBanner;
