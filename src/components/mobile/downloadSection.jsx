import React from 'react';
import Image from 'Components/core/common/lazyImage';
import { strings } from 'Constants/strings';

class DownloadSection extends React.Component {
	getDownloadLinks = () => (
		<div className='download-links'>
			<a
				rel='noopener noreferrer'
				target='_blank'
				href='https://itunes.apple.com/us/app/tourlandish/id899327000?ls=1&mt=8'
			>
				<Image
					alt='android-download'
					url='https://cdn-imgix.headout.com/assets/images/badges/apple-store-badge.svg'
					height={64}
				/>
			</a>
			<a
				rel='noopener noreferrer'
				target='_blank'
				href='https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=en'
			>
				<Image
					alt='android-download'
					url='https://cdn-imgix.headout.com/assets/images/badges/google-play-badge.png'
					height={64}
				/>
			</a>
		</div>
	);

	getMiddleContent = () => (
		<div className='middle-content'>
			<div className='title'>{strings.DS_TITLE}</div>
			<div className='line' />
			<div className='subtitle'>{strings.DS_SUBTITLE}</div>
			{this.getDownloadLinks()}
		</div>
	);

	render() {
		return (
			<div className='download-section'>{this.getMiddleContent()}</div>
		);
	}
}

export default DownloadSection;
