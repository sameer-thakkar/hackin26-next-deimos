import React from 'react';
import PropTypes from 'prop-types';
import UrlUtils from 'Utils/urlUtils';

export default class ProductOverview extends React.PureComponent {
	static propTypes = {
		params: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		disableTranslate: PropTypes.bool.isRequired,
		reviewSectionRef: PropTypes.any,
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
		const { lang } = this.props.params;
		const langPrefix = lang ? `/${lang}` : '';

		const linkTexts = [displayName].concat(
			categoriesFromRoot
				.map(category => category.get('displayName'))
				.toJS(),
		);

		const linkUrls = [cityFeedLink].concat(
			categoriesFromRoot
				.map(
					category =>
						`${UrlUtils.getBaseUrl()}${langPrefix}/category/${category.get(
							'id',
						)}/${category.get('urlSlug')}`,
				)
				.toJS(),
		);

		return { linkTexts, linkUrls };
	}
}
