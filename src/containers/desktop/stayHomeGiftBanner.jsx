import React from 'react';
import Link from 'next/link';
import EmbedSVG from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import FeedPageSvg from 'Static/svg/feed-page.svg';
import { strings } from 'Constants/strings';

const StayHomeGiftBanner = ({ lang }) => {
	return (
		<div className='stay-home-gift-banner'>
			<div className='content'>
				<LSpan className='heading'>
					{strings.CTP_STAY_AT_HOME_GIFT.title}
				</LSpan>
				<LSpan className='intro-text'>
					{strings.CTP_STAY_AT_HOME_GIFT.description}
				</LSpan>
				<Link
					href={`${
						lang ? '/[lang]' : ''
					}/category/2503/digital-experiences-gifts`}
					as={`${
						lang ? `/${lang}` : ''
					}/category/2503/digital-experiences-gifts`}
				>
					<div className='lets-gift'>
						<LSpan className='lets-gift-text'>
							{strings.CTP_STAY_AT_HOME_GIFT.CTA}
						</LSpan>
						<EmbedSVG path={FeedPageSvg} symbolID='chevron-right' />
					</div>
				</Link>
			</div>
			<div className='icon'>
				<EmbedSVG path={FeedPageSvg} symbolID='online-gift-box' />
			</div>
		</div>
	);
};

export default StayHomeGiftBanner;
