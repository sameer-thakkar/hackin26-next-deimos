import React from 'react';
import PropTypes from 'prop-types';

import LocalStoreUtils from 'Utils/localStoreUtils';
import LogUtils from 'Utils/logUtils';
import ImageModal from './imageModal';

class PromotionalPopup extends React.PureComponent {
	static propTypes = {
		location: PropTypes.object.isRequired,
	};

	constructor(props) {
		super(props);
		this.state = {
			validBannerAvailable: false,
			isPopupVisible: false,
		};
	}

	componentDidMount() {
		this.popupInfo = this.getPopupInfoFromParam(this.props.location);
		if (this.popupInfo) {
			this.setState({ validBannerAvailable: true });
			if (!LocalStoreUtils.read(this.getPopupCampaignKey())) {
				this.setState({ isPopupVisible: true });
				LocalStoreUtils.write(this.getPopupCampaignKey(), true);
			}
		}
	}

	componentDidCatch(err, errInfo) {
		LogUtils.error(err, errInfo);
	}

	getPopupCampaignKey = () => `${this.popupInfo.id}-popup-triggered`;

	getPopupInfoFromParam = location => {
		const infoRaw = location.query.hp;
		if (!infoRaw) {
			return null;
		}
		const info = JSON.parse(decodeURIComponent(atob(infoRaw)));
		const { id, imageUrl, redirectUrl } = info;
		if (!imageUrl || !redirectUrl || !id) {
			return null;
		}
		return info;
	};

	render() {
		if (!this.state.validBannerAvailable || !this.state.isPopupVisible) {
			return null;
		}
		return (
			<div className='promotional-popup'>
				<ImageModal
					onClose={() => this.setState({ isPopupVisible: false })}
					onBodyClick={() => {
						window.location.href = this.popupInfo.redirectUrl;
					}}
					isOpen={this.state.isPopupVisible}
					imageUrl={this.popupInfo.imageUrl}
				/>
			</div>
		);
	}
}

export default PromotionalPopup;
