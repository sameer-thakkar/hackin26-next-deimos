/* eslint-disable new-cap */

import React from 'react';
import PropTypes from 'prop-types';
import { fromJS } from 'immutable';
import Button from '../core/common/button';
import DropdownFieldValidated from '../common/dropdownFieldValidated';
import Input from '../core/common/textInputBox';
import { CURRENCY_CONVERSION_CODES } from 'Constants/constants';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class AffiliatesPreferences extends React.Component {
	static propTypes = {
		user: PropTypes.object,
		updateAffiliateDetails: PropTypes.func.isRequired,
		currencies: PropTypes.object,
		currenciesMap: PropTypes.object,
	};

	constructor(props) {
		super(props);
		const { affiliateDetails } = this.props.user;

		this.state = {
			markUpEnabled: affiliateDetails.get('markUpEnabled') || false,
			markupType: affiliateDetails.get('markupType') || 'ABSOLUTE',
			markupValue: affiliateDetails.get('markup') || 0,
			markupCurrencyCode:
				affiliateDetails.get('markupCurrencyCode') || 'USD',
			isApplied: false,
		};
	}

	componentWillReceiveProps(nextProps) {
		const { user } = nextProps;

		if (user !== undefined) {
			const { affiliateDetails } = user;
			this.setState({
				markUpEnabled: affiliateDetails.get('markUpEnabled') || false,
				markupType: affiliateDetails.get('markupType'),
				markupValue: affiliateDetails.get('markup') || 0,
				markupCurrencyCode:
					affiliateDetails.get('markupCurrencyCode') || 'USD',
			});
		}
	}

	onRadioChange = e => {
		this.setState({ markupType: e.target.value });
	};

	onChange = val => {
		this.setState({ markupCurrencyCode: val });
	};

	getCurrencyList = () => {
		const { currenciesMap } = this.props;
		const currencyList = CURRENCY_CONVERSION_CODES.map(currencyCode => {
			const currency = currenciesMap.get(currencyCode);
			if (!currency) return null;
			const { code } = currency;
			return { value: code };
		}).filter(x => !!x);
		return fromJS(currencyList);
	};

	getButtonText = () => {
		if (this.state.isApplied) {
			return 'Applied';
		}
		return 'Apply';
	};

	getCurrencyDropDown = () => (
		<DropdownFieldValidated
			className='core-currency'
			label='Currency'
			name='Currency'
			value={this.state.markupCurrencyCode}
			onChange={this.onChange}
			autoComplete='off'
			autoFocus={false}
			successText=''
			errorText=''
			options={this.getCurrencyList()}
		/>
	);

	updateMarkupDetails = async e => {
		e.preventDefault();
		if (this.state.isApplied) return;

		this.setState({ isApplied: true });
		const { markupType, markupValue, markupCurrencyCode } = this.state;
		await this.props.updateAffiliateDetails({
			markupType,
			markup: markupValue,
			markupCurrencyCode,
		});
	};

	render() {
		const { markUpEnabled, markupValue, markupType } = this.state;
		return markUpEnabled === true ? (
			<div className='invite-popup-content'>
				<div className='title-content'>
					<LSpan>
						{strings.PROFILE_PAGE.MARKUP_SECTION.UPDATE_DESC}
					</LSpan>
				</div>
				<div className='markup-type-wrapper'>
					<div>
						<LSpan>
							{strings.PROFILE_PAGE.MARKUP_SECTION.TITLE}
						</LSpan>
					</div>
					<div>
						<input
							type='radio'
							name='absolute'
							value='ABSOLUTE'
							checked={markupType === 'ABSOLUTE'}
							onChange={this.onRadioChange}
						/>{' '}
						<LSpan>
							{strings.PROFILE_PAGE.MARKUP_SECTION.TYPES.ABSOLUT}
						</LSpan>
					</div>
					<div>
						<input
							type='radio'
							name='percentage'
							value='PERCENTAGE'
							checked={markupType === 'PERCENTAGE'}
							onChange={this.onRadioChange}
						/>{' '}
						{strings.PROFILE_PAGE.MARKUP_SECTION.TYPES.PERCENTAGE}
					</div>
				</div>

				<div className='markup-details'>
					{this.state.markupType === 'PERCENTAGE' ? (
						<div className='percentage-details'>
							<div className='markup-amount'>
								<div className='markup-text'>
									<LSpan>
										{
											strings.PROFILE_PAGE.MARKUP_SECTION
												.PERCENTAGE
										}
									</LSpan>
								</div>
								<Input
									name='markup-value'
									className='percentage-input'
									value={markupValue}
									onChange={e =>
										this.setState({
											markupValue: e.target.value,
										})
									}
								/>
							</div>
						</div>
					) : null}
					{this.state.markupType === 'ABSOLUTE' ? (
						<div className='absolute-details'>
							<div className='content-wrapper'>
								{this.getCurrencyDropDown()}
								<div className='markup-amount'>
									<div className='markup-text'>
										<LSpan>
											{
												strings.PROFILE_PAGE
													.MARKUP_SECTION.AMOUNT
											}
										</LSpan>
									</div>
									<Input
										className='absolute-input'
										name='markup-value'
										value={markupValue}
										onChange={e =>
											this.setState({
												markupValue: e.target.value,
											})
										}
									/>
								</div>
							</div>
						</div>
					) : null}
				</div>
				<Button
					className='apply-button'
					onClick={this.updateMarkupDetails}
					children={this.getButtonText()}
					disabled={this.state.isApplied}
				/>
			</div>
		) : null;
	}
}

export default AffiliatesPreferences;
