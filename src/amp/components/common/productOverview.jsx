import React from 'react';
import PropTypes from 'prop-types';
import UrlUtils from 'Utils/urlUtils';

export default class ProductOverview extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		disableTranslate: PropTypes.bool.isRequired,
	};

	getCity() {
		const { city } = this.props.product;
		const { code: cityCode, displayName } = city;
		const cityFeedLink = UrlUtils.getCityFeedLink(cityCode);
		return { displayName, cityFeedLink };
	}

	getBreadCrumbLinks() {
		const { displayName, cityFeedLink } = this.getCity();

		const { categoriesFromRoot } = this.props.product;

		const linkTexts = ['Home', displayName].concat(
			categoriesFromRoot
				.map(category => category.get('displayName'))
				.toJS(),
		);

		const linkUrls = ['/', cityFeedLink].concat(
			categoriesFromRoot
				.map(
					category =>
						`${UrlUtils.getBaseUrl()}/category/${category.get(
							'id',
						)}/${category.get('urlSlug')}`,
				)
				.toJS(),
		);

		return { linkTexts, linkUrls };
	}
}
