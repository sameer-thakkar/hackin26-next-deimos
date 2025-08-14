import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Dropdown from '@headout/aer/src/atoms/Dropdown';
import Input from '@headout/aer/src/atoms/Input';
import OldButton from '@headout/aer/src/atoms/OldButton';
import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import LH1 from 'Components/common/localizedTags/localizedHeading1';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { getCurrencyCodesListFromMap } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const MarkupWrapper = styled.div`
	display: grid;
	grid-row-gap: 1rem;
`;

const StyledAffiliatesPreferences = styled.div`
	max-width: 75rem;
	margin: 3.125rem auto 0 auto;
	color: ${COLORS.GRAY.G2};

	.title-content {
		${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_REGULAR)}
		text-align: left;
		color: ${COLORS.GRAY.G2};
	}

	@media (max-width: 768px) {
		margin-top: 4.6875rem;
		padding: 0 1.5rem;
		.title-content {
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_SMALL)}
		}
	}

	.markup-type-wrapper {
		margin-bottom: 1.875rem;
		display: flex;
		flex-direction: column;
		text-align: left;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};

		input {
			margin: 0 1.25rem;
			background-color: ${COLORS.PURPS};
		}

		span {
			font-size: 0.9375rem;
		}
		.markup-type-title {
			margin-bottom: 0.625rem;
		}
	}

	.markup-details {
		margin-bottom: 1.875rem;
		text-transform: uppercase;
		text-align: left;

		.absolute-details {
			.content-wrapper {
				display: flex;
				align-items: flex-start;

				label {
					text-align: left;
				}

				.currency-field {
					width: 40%;
					margin-right: 1.25rem;
				}

				.markup-field {
					width: 40%;
				}
			}
		}
	}
`;

type Props = {
	user?: any;
	updateAffiliateDetails?: (...args: any[]) => any;
	currencies?: any;
	currenciesMap?: any;
};

type State = any;

class AffiliatesPreferences extends React.Component<Props, State> {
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

	componentDidUpdate(prevProps: Props) {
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
				notify.show({
					text: strings.PRICE_MARKUP.SUCCESS_MESSAGE,
					type: 'success',
					timeout: 4000,
				});
			},
		);
	}

	onRadioChange = (e: any) => {
		this.setState({ markupType: e.target.value });
	};

	onCurrencyChange = (value: any) => {
		this.setState({ markupCurrencyCode: value });
	};

	getCurrencyList = () => {
		const { currenciesMap } = this.props;
		const currencyList = getCurrencyCodesListFromMap(currenciesMap)
			.map((currencyCode: string) => {
				const currency = currenciesMap?.[currencyCode];
				if (!currency) return null;
				const { code } = currency;
				return { value: code, label: code };
			})
			.filter((x: any) => !!x);
		return currencyList;
	};

	getButtonText = () => {
		if (this.state.isApplying) {
			return strings.PRICE_MARKUP.BUTTON_STATE.APPLYING;
		}
		return strings.PRICE_MARKUP.BUTTON_STATE.APPLY;
	};

	updateMarkupDetails = async (e: any) => {
		e.preventDefault();
		this.setState({ isApplying: true });
		const { markupType, markupValue, markupCurrencyCode } = this.state;
		// Distribution (@malaiya) asked us to limit the markup to 500
		if (markupValue < 0 || markupValue > 500) {
			notify.show({
				text: strings.PRICE_MARKUP.ERROR_MESSAGE,
				type: 'error',
				timeout: 4000,
			});
			this.setState({ isApplying: false });
		} else {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			await this.props.updateAffiliateDetails({
				markupType,
				markup: markupValue,
				markupCurrencyCode,
			});
		}
	};

	render() {
		const { markUpEnabled, markupValue, markupType, markupCurrencyCode } =
			this.state;
		return markUpEnabled === true ? (
			<StyledAffiliatesPreferences>
				<LH1 className='title-content mb-2'>
					{strings.PROFILE_PAGE.MARKUP_SECTION.UPDATE_DESC}
				</LH1>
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
								handleChange={(value: any) =>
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
											// @ts-expect-error TS(7031): Binding element 'value' implicitly has an 'any' ty... Remove this comment to see the full error message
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
										handleChange={(value: any) =>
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
				<OldButton
					tailwind='rounded-lg p-1.5'
					bgcolor={colors.PURPS}
					onClick={this.updateMarkupDetails}
					disabled={this.state.isApplying}
				>
					<TextBlock
						typeSetLabel={TYPE_LABELS.BUTTON_BIG}
						className='block'
						color='white'
						weight='bold'
						style={{ whiteSpace: 'pre' }}
					>
						{this.getButtonText()}
					</TextBlock>
				</OldButton>
			</StyledAffiliatesPreferences>
		) : null;
	}
}

export default AffiliatesPreferences;
