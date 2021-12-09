import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { Dropdown, Input } from '@headout/aer';

import { notify } from './notify';
import Button from './button';
import LSpan from './localizedTags/localizedSpan';
import { CURRENCY_CODES } from 'Constants/constants';
import { strings } from 'Constants/strings';

const MarkupWrapper = styled.div`
	display: grid;
	grid-row-gap: 1.6rem;
`;
class AffiliatesPreferences extends React.Component {
	static propTypes = {
		user: PropTypes.object,
		updateAffiliateDetails: PropTypes.func,
		currencies: PropTypes.object,
		currenciesMap: PropTypes.object,
	};

	state = {
		markupValue: 0,
		markUpEnabled: false,
		markupType: 'ABSOLUTE',
		markupCurrencyCode: 'USD',
		isApplying: null,
	};

	componentDidMount() {
		const {
			affiliateDetails: {
				markup: markupValue,
				markUpEnabled,
				markupType,
				markupCurrencyCode,
			},
		} = this.props.user;
		this.setState({
			...(markupValue && { markupValue }),
			...(markUpEnabled && { markUpEnabled }),
			...(markupType && { markupType }),
			...(markupCurrencyCode && { markupCurrencyCode }),
		});
	}

	componentDidUpdate(prevProps) {
		const { user } = this.props;
		if (!(user && prevProps.user !== user)) {
			return;
		}

		if (this.state.isApplying === null) return;

		const {
			affiliateDetails: {
				markup: markupValue,
				markUpEnabled,
				markupType,
				markupCurrencyCode,
			},
		} = user;
		this.setState(
			{
				...(markupValue && { markupValue }),
				...(markUpEnabled && { markUpEnabled }),
				...(markupType && { markupType }),
				...(markupCurrencyCode && { markupCurrencyCode }),
				isApplying: false,
			},
			() => {
				notify.show(
					strings.PRICE_MARKUP.SUCCESS_MESSAGE,
					'success',
					4000,
				);
			},
		);
	}

	onRadioChange = e => {
		this.setState({ markupType: e.target.value });
	};

	onCurrencyChange = value => {
		this.setState({ markupCurrencyCode: value });
	};

	getCurrencyList = () => {
		const { currenciesMap } = this.props;
		const currencyList = CURRENCY_CODES.map(currencyCode => {
			const currency = currenciesMap?.[currencyCode];
			if (!currency) return null;
			const { code } = currency;
			return { value: code, label: code };
		}).filter(x => !!x);
		return currencyList;
	};

	getButtonText = () => {
		if (this.state.isApplying) {
			return strings.PRICE_MARKUP.BUTTON_STATE.APPLYING;
		}
		return strings.PRICE_MARKUP.BUTTON_STATE.APPLY;
	};

	updateMarkupDetails = async e => {
		e.preventDefault();
		this.setState({ isApplying: true });
		const { markupType, markupValue, markupCurrencyCode } = this.state;
		if (markupValue < 0) {
			notify.show(strings.PRICE_MARKUP.ERROR_MESSAGE, 'error', 4000);
			this.setState({ isApplying: false });
		} else {
			await this.props.updateAffiliateDetails({
				markupType,
				markup: markupValue,
				markupCurrencyCode,
			});
		}
	};

	render() {
		const {
			markUpEnabled,
			markupValue,
			markupType,
			markupCurrencyCode,
		} = this.state;
		return markUpEnabled === true ? (
			<div className='price-markup-content'>
				<div className='title-content mb-2'>
					<LSpan>
						{strings.PROFILE_PAGE.MARKUP_SECTION.UPDATE_DESC}
					</LSpan>
				</div>
				<MarkupWrapper className='markup-type-wrapper'>
					<div className='markup-type-title'>
						<LSpan>
							{strings.PROFILE_PAGE.MARKUP_SECTION.TITLE}:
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
						<LSpan>
							{
								strings.PROFILE_PAGE.MARKUP_SECTION.TYPES
									.PERCENTAGE
							}
						</LSpan>
					</div>
				</MarkupWrapper>

				<div className='markup-details'>
					{this.state.markupType === 'PERCENTAGE' ? (
						<div className='percentage-details'>
							<label htmlFor='price-markup-percentage-field'>
								<LSpan>
									{
										strings.PROFILE_PAGE.MARKUP_SECTION
											.PERCENTAGE
									}
									:
								</LSpan>
							</label>
							<Input
								id='price-markup-percentage-field'
								value={markupValue}
								handleChange={value =>
									this.setState({
										markupValue: value,
									})
								}
							/>
						</div>
					) : null}
					{this.state.markupType === 'ABSOLUTE' ? (
						<div className='absolute-details'>
							<div className='content-wrapper'>
								<div className='currency-field'>
									<label htmlFor='price-markup-currency-dropdown'>
										<LSpan>{strings.CURRENCY}:</LSpan>
									</label>
									<div>
										<Dropdown
											id='price-markup-currency-dropdown'
											className='core-currency'
											placeholder={markupCurrencyCode}
											options={this.getCurrencyList()}
											handleChange={({ value }) => {
												this.onCurrencyChange(value);
											}}
										/>
									</div>
								</div>
								<div className='markup-field'>
									<label htmlFor='price-markup-field'>
										<LSpan>
											{
												strings.PROFILE_PAGE
													.MARKUP_SECTION.AMOUNT
											}
											:
										</LSpan>
									</label>
									<Input
										id='price-markup-field'
										value={markupValue}
										handleChange={value =>
											this.setState({
												markupValue: value,
											})
										}
									/>
								</div>
							</div>
						</div>
					) : null}
				</div>
				<Button
					primary
					onClick={this.updateMarkupDetails}
					disabled={this.state.isApplying}
				>
					{this.getButtonText()}
				</Button>
			</div>
		) : null;
	}
}

export default AffiliatesPreferences;
