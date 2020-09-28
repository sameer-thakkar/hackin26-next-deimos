import React from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import Link from 'next/link';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';
import { changeCity } from 'Actions/city';
import {
	getCitiesMap,
	getDiscoverableCityCodes,
	getUser,
	getHost,
} from 'Utils/stateUtils';
import { trackPageView } from 'Utils/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { getWebPathString } from 'Utils/urlUtils';
import { changePage } from 'Actions/page';
import { fetchCities } from 'Thunks/city';
import LazyImage from 'Components/common/lazyImage';
import HelmetUtilities from 'Utils/helmetUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { getCityPageHref, getCityUrl } from 'Utils/cityUtils';

class CitiesPageElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		cityCodes: PropTypes.object.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onCitySelected: PropTypes.func.isRequired,
		user: PropTypes.object,
		params: PropTypes.object,
		host: PropTypes.string.isRequired,
		cookies: PropTypes.object,
	};

	state = { isEmailCaptureFormOpen: false };

	componentDidMount() {
		trackPageView({
			pageType: PAGE_TYPE.HOME,
		});
		this.props.onMountDispatch();
	}

	onCityClick = city => {
		const { onCitySelected, cookies } = this.props;
		const { cityCode } = city;
		onCitySelected({ cityCode, cookies });
	};

	getCities = () =>
		this.props.cityCodes.map(cityCode =>
			this.props.citiesMap.get(cityCode),
		);

	mapCityToCityComp = city => {
		const { lang } = this.props.params;
		const { cityCode, displayName, imageURL } = city;
		return (
			<Link
				key={cityCode}
				as={getCityUrl({ city, paramLang: lang })}
				href={getCityPageHref({ city, paramLang: lang })}
			>
				<a
					className='city-wrapper block'
					onClick={() => this.onCityClick(city)}
				>
					<LazyImage
						url={imageURL}
						width={375}
						height={240}
						alt={displayName}
						render={false}
					/>
					<h2>{displayName}</h2>
				</a>
			</Link>
		);
	};

	render() {
		return (
			<div className='cities-page-wrapper'>
				<HelmetUtilities {...this.props.helmetFunctions} />
				{this.getCities().map(this.mapCityToCityComp)}
			</div>
		);
	}
}

const mapStateToProps = state => ({
	citiesMap: getCitiesMap(state),
	cityCodes: getDiscoverableCityCodes(state),
	user: getUser(state),
	host: getHost(state),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPE.CITIES));
		dispatch(fetchCities());
	},
	onCitySelected({ cityCode, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
	},
});

const mergeProps = (stateProps, dispatchProps, ownProps) => {
	const onMountDispatch = () => {
		const { host } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			Router.replace('/category/[id]', redirectUrl);
		}
		dispatchProps.onMountDispatch();
	};

	return {
		...stateProps,
		...dispatchProps,
		onMountDispatch,
		...ownProps,
	};
};

const connectCitiesPage = connect(
	mapStateToProps,
	mapDispatchToProps,
	mergeProps,
);

const CitiesPage = connectCitiesPage(withCookies(CitiesPageElements));

export default CitiesPage;
