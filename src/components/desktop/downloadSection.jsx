import React from 'react';
import Image from '../core/common/lazyImage';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class DownloadSection extends React.Component {
	getIPhoneSection = () => (
		<div className='phone-wrapper'>
			<div className='iphone-wrapper'>
				<Image
					alt='iphone'
					className='image'
					url='https://cdn-imgix.headout.com/assets/images/views/app-download/Apple-iPhone-7-Silver.png'
					width={230}
					height={470}
					format='png'
				/>
			</div>
		</div>
	);

	getAndroidSection = () => (
		<div className='phone-wrapper'>
			<div className='android-wrapper'>
				<Image
					alt='android'
					className='image'
					url='https://cdn-imgix.headout.com/assets/images/views/app-download/Google-Pixel-Really-Blue.png'
					width={230}
					height={470}
					format='png'
				/>
			</div>
		</div>
	);

	getDownloadLinks = () => (
		<div className='download-links'>
			<a
				rel='noopener noreferrer'
				target='_blank'
				href='https://itunes.apple.com/us/app/tourlandish/id899327000?ls=1&mt=8'
			>
				<Image
					alt='Download iPhone app'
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
					alt='Download Android app'
					url='https://cdn-imgix.headout.com/assets/images/badges/google-play-store-badge.svg'
					height={64}
				/>
			</a>
		</div>
	);

	getPhoneField = () => (
		<div className='phone-field'>
			<div className='country-code'>
				<input type='text' placeholder='US +1' />
			</div>
			<div className='phone-number'>
				<input type='text' placeholder='123-456-7890' />
			</div>
			<div className='submit-button'>
				<span>Send Link</span>
			</div>
		</div>
	);

	getMiddleContent = () => (
		<div className='middle-content'>
			<div className='title'>
				<LSpan>{strings.DOWNLOAD_SECTION.TITLE}</LSpan>
			</div>
			<div className='line' />
			<div className='subtitle'>
				<LSpan>{strings.DOWNLOAD_SECTION.SUBTITLE}</LSpan>
			</div>
			{/*
				this.getPhoneField()
			*/}
			{this.getDownloadLinks()}
		</div>
	);

	getDownloadSection = () => (
		<div className='download-section'>
			{this.getIPhoneSection()}
			{this.getMiddleContent()}
			{this.getAndroidSection()}
		</div>
	);

	render() {
		return this.getDownloadSection();
	}
}

export default DownloadSection;
