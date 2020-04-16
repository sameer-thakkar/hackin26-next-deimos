import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import EmbedSvg from 'Components/core/common/embedSVG';
import DateUtils from 'Utils/dateUtils';
import { getApiString, replacePageQuery } from 'Utils/urlUtils';
import Gen from 'Utils/gen';

class FilterTagsElements extends React.PureComponent {
	static propTypes = {
		location: PropTypes.object,
		currency: PropTypes.object,
		filterTags: PropTypes.array,
	};

	componentDidUpdate(prevProps) {
		const { location } = this.props;
		if (prevProps.location !== location) {
			this.tags = this.getTags(location);
		}
	}

	/*
		Refactoring possible: Select query params which are
		required and ignore extra information.
	*/
	getTags = location => {
		const queryObject = Gen.clone(location.query);
		delete queryObject.bi; // Delete bi (banner info) used for time urgency experiment
		delete queryObject.couponValue; // Used for coupon code & value from url params
		delete queryObject.couponCode;
		return queryObject;
	};

	getPriceRangeText = (low, high, currency) => {
		const { localSymbol } = currency;
		if (low && high) return `${localSymbol} ${low} - ${high}`;
		else if (low) return `>${localSymbol}${low}`;
		else if (high) return `<${localSymbol}${high}`;
		return '';
	};

	getFilterTags = () => {
		const tags = this.tags;
		const tagsList = [];
		Object.keys(tags).forEach((key, i) => {
			switch (key) {
				case 'filter-dates[]': {
					const dates =
						tags['filter-dates[]'].length > 0
							? tags['filter-dates[]'].split(',')
							: [];
					dates.forEach((value, j) => {
						tagsList.push(
							this.generateLi(
								j * 10 + i,
								DateUtils.format(new Date(value), 'mmm-dd'),
								'filter-dates[]',
								value,
							),
						);
					});
					break;
				}
				case 'filter-price-high': {
					const { currency } = this.props;
					if (!currency) break;
					const priceRangeText = this.getPriceRangeText(
						tags['filter-price-low'],
						tags['filter-price-high'],
						currency,
					);
					tagsList.push(
						this.generateLi(
							i,
							priceRangeText,
							'filter-price',
							null,
						),
					);
					break;
				}
				case 'filter-times[]': {
					const times =
						tags['filter-times[]'].length > 0
							? tags['filter-times[]'].split(',')
							: [];
					times.forEach((value, j) => {
						tagsList.push(
							this.generateLi(
								j * 10 + i,
								value.toLowerCase(),
								'filter-times[]',
								value,
							),
						);
					});
					break;
				}
				default: {
					break;
				}
			}
		});
		return tagsList;
	};

	generateLi = (i, text, k, v) => (
		<li key={i} className='core-tag'>
			<span className='core-tag-text'>{text}</span>
			<span
				className='core-tag-close'
				onClick={() => this.removeFilter(k, v)}
			>
				<EmbedSvg path={this.tourListPageSVG} symbolID='cancel' />
			</span>
		</li>
	);

	removeFilter = (k, v) => {
		const { asPath, pathname } = this.props.location;
		const tags = this.tags;
		switch (k) {
			case 'filter-dates[]': {
				const dates = tags['filter-dates[]'].split(',');
				const index = dates.indexOf(v);
				dates.splice(index, 1);
				if (dates.length > 0) {
					tags['filter-dates[]'] = dates.join(',');
				} else {
					delete tags['filter-dates[]'];
				}
				break;
			}
			case 'filter-price': {
				delete tags['filter-price-low'];
				delete tags['filter-price-high'];
				break;
			}
			case 'filter-times[]': {
				const times = tags['filter-times[]'].split(',');
				const index = times.indexOf(v);
				times.splice(index, 1);
				if (times.length > 0) {
					tags['filter-times[]'] = times.join(',');
				} else {
					delete tags['filter-times[]'];
				}
				break;
			}
			default: {
				break;
			}
		}
		replacePageQuery(pathname, asPath, tags);
	};

	tags = this.getTags(this.props.location);

	tourListPageSVG = require('Static/svg/product.svg');

	render() {
		const tagsList = this.getFilterTags();
		return tagsList.length > 0 ? (
			<ul className='core-tags-list'>{this.getFilterTags()}</ul>
		) : null;
	}
}

const mapStateToProps = (state, ownProps) => {
	const { location } = ownProps;
	const { query, search } = location;
	const params = search.toString().substring(1); // first character is '?';
	const cityCode = getApiString(query.city);
	const currency = state.getIn([
		'productList',
		cityCode,
		params,
		'metaData',
		'currency',
	]);
	return {
		location,
		currency,
	};
};

const FilterTags = connect(mapStateToProps)(FilterTagsElements);

export default FilterTags;
