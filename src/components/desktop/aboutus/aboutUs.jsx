import React from 'react';
import AboutUsCollage from './aboutUsCollage';
import AboutUsJob from './aboutUsJob';
import Analytics from 'Utils/analytics';
import ImageModal from '../../common/imageModal';
import InThePress from './inThePress';
import PageDescription from './pageDescription';
import ThreeSplitDescription from './threeSplitDescription';

class AboutUs extends React.Component {
	componentDidMount() {
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.ABOUT_US_SCREEN,
		});
	}

	shouldComponentUpdate() {
		return false;
	}

	render() {
		return (
			<div className='about-us-wrapper'>
				<PageDescription />
				<ThreeSplitDescription />
				<AboutUsCollage />
				<AboutUsJob />
				<InThePress />
				<ImageModal />
			</div>
		);
	}
}

export default AboutUs;
