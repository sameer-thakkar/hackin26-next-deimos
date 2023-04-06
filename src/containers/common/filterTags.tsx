import React from 'react';
import { connect } from 'react-redux';

import { CancelSvg } from 'Assets/svg/product';

import { format } from 'Utils/dateUtils';
import { clone } from 'Utils/gen';
import { getApiString, replacePageQuery } from 'Utils/urlUtils';

type FilterTagsElementsProps = {
	location?: any;
	currency?: any;
	filterTags?: any[];
};

class FilterTagsElements extends React.PureComponent<FilterTagsElementsProps> {
	componentDidUpdate(prevProps: FilterTagsElementsProps) {
		const { location } = this.props;
		if (prevProps.location !== location) {
			this.tags = this.getTags(location);
		}
	}

	/*
		Refactoring possible: Select query params which are
		required and ignore extra information.
	*/
	getTags = (location: any) => {
		const queryObject = clone(location.query);
		delete queryObject.bi; // Delete bi (banner info) used for time urgency experiment
		delete queryObject.couponValue; // Used for coupon code & value from url params
		delete queryObject.couponCode;
		return queryObject;
	};

	getPriceRangeText = (low: any, high: any, currency: any) => {
		const { localSymbol } = currency;
		if (low && high) return `${localSymbol} ${low} - ${high}`;
		else if (low) return `>${localSymbol}${low}`;
		else if (high) return `<${localSymbol}${high}`;
		return '';
	};

	getFilterTags = () => {
		const tags = this.tags;
		// @ts-expect-error TS(7034): Variable 'tagsList' implicitly has type 'any[]' in... Remove this comment to see the full error message
		const tagsList = [];
		Object.keys(tags).forEach((key, i) => {
			switch (key) {
				case 'filter-dates[]': {
					const dates =
						tags['filter-dates[]'].length > 0
							? tags['filter-dates[]'].split(',')
							: [];
					dates.forEach((value: any, j: any) => {
						tagsList.push(
							this.generateLi(
								j * 10 + i,
								format(new Date(value), 'mmm-dd'),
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
					times.forEach((value: any, j: any) => {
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
		// @ts-expect-error TS(7005): Variable 'tagsList' implicitly has an 'any[]' type... Remove this comment to see the full error message
		return tagsList;
	};

	// @ts-expect-error TS(7006): Parameter 'i' implicitly has an 'any' type.
	generateLi = (i, text, k, v) => (
		<li key={i} className='core-tag'>
			<span className='core-tag-text'>{text}</span>
			<span
				className='core-tag-close'
				onClick={() => this.removeFilter(k, v)}
			>
				<CancelSvg />
			</span>
		</li>
	);

	removeFilter = (k: any, v: any) => {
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
		// @ts-expect-error TS(2554): Expected 3 arguments, but got 1.
		replacePageQuery(tags);
	};

	tags = this.getTags(this.props.location);

	render() {
		const tagsList = this.getFilterTags();
		return tagsList.length > 0 ? (
			<ul className='core-tags-list'>{this.getFilterTags()}</ul>
		) : null;
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { location } = ownProps;
	const { query, search } = location;
	const params = search.toString().substring(1); // first character is '?';
	const cityCode = getApiString(query.city);
	const currency =
		state?.productList?.[cityCode]?.[params]?.metaData?.currency;
	return {
		location,
		currency,
	};
};

const FilterTags = connect(mapStateToProps)(FilterTagsElements);

export default FilterTags;
