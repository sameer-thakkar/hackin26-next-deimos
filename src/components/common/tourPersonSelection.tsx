import { Component } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import NumberPicker from 'Components/common/numberPicker';

import { isBroadwayShow as isBroadwayShowfromBookingUtils } from 'Utils/bookingUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { getProfileText } from 'Utils/gen';
import { getMinMaxPaxForPaxType, getTour } from 'Utils/pricingUtils';
import type { TIntlAdapter } from 'I18n/types';

import type { PaxTypes } from 'ReduxTypes/paxStore';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const TourPersonSelectionWrapper = styled.div`
	width: 100%;
	margin-top: 2.5rem;

	@media (max-width: 768px) {
		margin-top: 1.5rem;
	}
`;

const CorePersonSelection = styled.div`
	position: relative;
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-row-gap: 1.5rem;

	.person-profile {
		display: grid;
		grid-template-columns: 25rem max-content auto;
		width: 100%;
		box-sizing: border-box;
		font-family: ${fonts.HALYARD.TEXT};

		.profile-description {
			margin-right: 1.5rem;

			.profile-type {
				width: 100%;
				margin: 0;
				text-transform: capitalize;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
				color: ${colors.GREY['44']};
			}

			.profile-text {
				width: 100%;
				margin-top: 0.5rem;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
				color: ${colors.GREY['66']};
			}

			.price-tag {
				display: flex;
				flex-direction: column;
				align-items: end;
				justify-content: center;

				.final-price {
					margin: 0;
					font-size: 0.75rem;
					font-weight: 500;
					color: ${colors.CHARCOAL};
					text-align: right;
				}

				.original-price {
					margin: 0;
					font-size: 0.75rem;
					font-weight: 500;
					opacity: 0.5;
					text-decoration: line-through;
					color: ${colors.CHARCOAL};
					text-align: right;
				}
			}
		}

		.core-number-picker {
			display: flex;
			align-items: center;

			.disabled {
				background: ${colors.GREY.F0};
				color: ${colors.GREY['88']};
				cursor: auto;
			}

			.value {
				font-family: ${fonts.HALYARD.TEXT};
				padding-top: 0;
			}
		}

		.profile-price {
			display: flex;
			justify-content: flex-end;
			align-items: center;
			margin-right: 1.25rem;

			.list-price {
				margin: 0;
				color: #444;
				text-align: right;
				${getFontDetailsByLabel(TYPE_LABELS.TABLE_LARGE_HEAVY)};
			}
		}
	}

	.total-price-wrapper {
		display: flex;
		border-top: 1px solid #eee;
		width: 100%;
		justify-content: space-between;
		padding: 0.625rem 0;
		margin-top: 1.25rem;

		.split-left {
			span {
				font-size: 1rem;
				color: ${colors.CHARCOAL};
				font-weight: 900;
			}
		}

		.split-right {
			span {
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 1rem;
				font-weight: 500;
				color: ${colors.CHARCOAL};
			}
		}
	}

	.tap-for-more {
		display: block;
		width: 100%;
		text-align: left;
		font-family: ${fonts.HALYARD.TEXT};
		color: ${colors.PURPS};
		font-size: 0.875rem;
		margin-bottom: 0;

		.tap-types {
			text-transform: capitalize;
		}
	}

	.overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 1999;
		visibility: visible;

		.overlay-cover {
			position: absolute;
			width: 100%;
			height: 100vh;
			background-color: rgba(0, 0, 0, 0.7);
		}

		.selection-container {
			position: absolute;
			box-sizing: border-box;
			padding: 1.25rem;
			bottom: 0;
			width: 100%;
			background-color: ${colors.WHITE};
			display: flex;
			flex-direction: column;

			.title {
				width: 100%;
				font-size: 1rem;
				color: ${colors.CHARCOAL};
				font-weight: 900;
				margin: 0;
				text-transform: capitalize;
				padding-bottom: 0.625rem;
				margin-bottom: 0.3125rem;
				border-bottom: solid 0.5px ${colors.GREY[88]};
			}

			.person-profile {
				height: 4.375rem;
				position: relative;
				align-items: flex-start;
				margin: 0;
				padding: 0.9375rem 0;

				.profile-description {
					margin-right: 1.25rem;
					width: auto;
					flex: 1;
					flex-wrap: nowrap;

					.profile-type,
					.profile-text {
						width: initial;
						display: inline-block;
					}

					.profile-text {
						margin-top: 0.1875rem;
						margin-left: 0.625rem;

						&:before {
							content: '(';
						}

						&:after {
							content: ')';
						}
					}

					.price-tag {
						display: flex;
						position: absolute;
						left: 0;
						bottom: 0.5625rem;
						width: initial;
						font-size: 0.75rem;
						font-weight: 400;

						&:after {
							content: '';
						}

						.final-price {
							margin: 0;
							font-size: 0.75rem;
							font-weight: 400;
							color: ${colors.CHARCOAL};
						}

						.original-price {
							display: none;
							margin: 0 0.3125rem;
							font-size: 0.75rem;
							font-weight: 400;
							opacity: 0.5;
							text-decoration: line-through;
							color: ${colors.CHARCOAL};
						}
					}
				}

				.profile-price {
					display: flex;
					flex-direction: column;
					position: absolute;
					left: 0;
					bottom: 0.5625rem;
					width: 6.25rem;
					font-size: 0.75rem;
					font-weight: 400;

					&:after {
						content: '';
					}

					.list-price {
						margin: 0;
						font-family: ${fonts.HALYARD.DISPLAY};
						font-size: 0.75rem;
						font-weight: 400;
						color: ${colors.CHARCOAL};
						text-align: right;
					}
				}
			}

			.core-button {
				width: 7.875rem;
				margin-top: 0.625rem;
				align-self: flex-end;
			}
		}
	}

	.overlay-close {
		visibility: hidden;
	}

	@media (max-width: 768px) {
		.person-profile {
			align-items: center;
			grid-template-columns: repeat(3, 1fr);
			padding-bottom: 1.25rem;
			border-bottom: 1px dashed ${colors.GREY.E2};

			&:last-child {
				border-bottom: none;
			}

			.profile-description {
				text-align: left;

				.profile-type {
					font-weight: 500;
					font-size: 0.9375rem;
					line-height: 1.25rem;
				}

				.profile-text {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
					color: ${colors.GREY['88']};
					margin-top: 0.25rem;
				}
			}

			.core-number-picker {
				display: flex;
				align-items: center;
				margin-left: 0;

				.action-handle {
					height: 2rem;
					width: 2rem;
				}

				.disabled {
					background: ${colors.GREY.F0};
					color: ${colors.GREY['88']};
					cursor: auto;
				}

				.value {
					${getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR_HEAVY)};
					color: ${colors.GREY['44']};
					padding-top: 0;
				}
			}

			.profile-price {
				margin-right: 0;

				.list-price {
					${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)};
					color: ${colors.GREY['44']};
				}
			}
		}
	}
`;

const PriceWrapper = styled.div<{ selectionCount?: boolean }>`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: end;

	.scratch-price {
		color: ${colors.GREY_DS.G3};
		margin-top: 0.25rem;
		text-decoration: line-through;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	.original-price {
		color: ${({ selectionCount }) =>
			selectionCount ? colors.GREY_DS.G2 : colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.TABLE_LARGE_HEAVY)};
	}
`;

type Props = {
	tourGroupId: number | string;
	finalProfilePersons: any;
	selectionMap: any;
	currency: any;
	inventory?: any;
	pricing?: any;
	showOriginalPriceAsPrimary?: boolean;
	onPersonSelectionChange: (...args: any[]) => any;
	paxTypes?: PaxTypes;
	intl: TIntlAdapter;
};

class TourPersonSelection extends Component<Props> {
	handleSelectionChange = (personType: any, val: any, changeQuery: any) => {
		const { onPersonSelectionChange, selectionMap } = this.props;
		const updatedSelectionMap = {
			...selectionMap,
			[personType.toUpperCase()]: val,
		};
		onPersonSelectionChange(updatedSelectionMap, changeQuery, personType);
	};

	// @ts-expect-error TS(7006): Parameter 'profile' implicitly has an 'any' type.
	renderProfile = (profile, i, data, isOverlay = false) => {
		const { intl } = this.props;
		const {
			currency,
			selectionMap,
			inventory,
			tourGroupId: id,
			pricing,
			showOriginalPriceAsPrimary,
			paxTypes,
		} = this.props;
		const { paxValidation, paxAvailability, tourId } = inventory;

		// @ts-expect-error TS(2345): Argument of type 'number' is not assignable to par... Remove this comment to see the full error message
		const bookingId = parseInt(id, 0);
		const isBroadwayShow = isBroadwayShowfromBookingUtils(bookingId);
		const tour = getTour(pricing, tourId);

		const { type, listingPrice, retailPrice } = profile;
		const hasDiscount = retailPrice > listingPrice;

		const { displayName, ageFrom, ageTo, description } =
			paxValidation?.[type] || {};

		const { minPax, maxPax } = getMinMaxPaxForPaxType({
			paxAvailability,
			paxValidation,
			paxType: type,
			selectionMap,
			tour,
		});
		let selectionCount = selectionMap?.[type] ?? minPax;

		if (selectionCount === 1 && isBroadwayShow) {
			selectionCount = 2;
			(this as any).onPickerChange(type, 2);
		} else if (selectionCount % 2 === 1 && isBroadwayShow) {
			selectionCount -= 1;
			(this as any).onPickerChange(type, selectionCount);
		}

		const showPrice =
			(showOriginalPriceAsPrimary ? retailPrice : listingPrice) *
			(isOverlay ? 1 : Math.max(selectionCount, 1));

		const orignalPrice =
			retailPrice * (isOverlay ? 1 : Math.max(selectionCount, 1));

		const profileText = description || getProfileText(ageFrom, ageTo, intl);
		const paxName = paxTypes?.[type]?.displayName || displayName;

		return (
			<div
				key={type}
				className='person-profile'
				data-qa-marker={`pax-${paxName}`}
			>
				<div className='profile-description'>
					<LP className='profile-type'>{paxName}</LP>
					<p className='profile-text'>{profileText}</p>
				</div>
				<NumberPicker
					value={selectionCount}
					minValue={minPax}
					maxValue={maxPax}
					onChange={(value, changeQuery) => {
						this.handleSelectionChange(type, value, changeQuery);
					}}
					step={isBroadwayShow ? 2 : 1}
				/>
				<div className='profile-price'>
					<PriceWrapper selectionCount={selectionCount}>
						<p className='list-price'>
							<span className='original-price'>
								{formatPrice(showPrice, currency)}{' '}
								{isOverlay ? intl.t('EACH') : ''}
							</span>
						</p>

						<Conditional
							if={hasDiscount && !showOriginalPriceAsPrimary}
						>
							<span className='scratch-price'>
								{formatPrice(orignalPrice, currency)}
							</span>
						</Conditional>
					</PriceWrapper>
				</div>
			</div>
		);
	};

	render() {
		const { finalProfilePersons, inventory } = this.props;
		const { tourId } = inventory;
		return (
			<TourPersonSelectionWrapper className={`pax-selection-${tourId}`}>
				<CorePersonSelection>
					{finalProfilePersons.map(this.renderProfile)}
				</CorePersonSelection>
			</TourPersonSelectionWrapper>
		);
	}
}

export default TourPersonSelection;
