import React from 'react';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';
import NumberPicker from 'Components/common/numberPicker';

import { isBroadwayShow as isBroadwayShowfromBookingUtils } from 'Utils/bookingUtils';
import { formatPrice, getProfileText } from 'Utils/gen';
import { getMinMaxPaxForPaxType, getTour } from 'Utils/pricingUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const TourPersonSelectionWrapper = styled.div`
	width: 100%;
	margin-top: 4rem;

	@media (max-width: 768px) {
		margin-top: 2.4rem;
	}
`;

const PriceWrapper = styled.div<{ selectionCount?: number }>`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: end;

	.scratch-price {
		color: ${colors.GREY_DS.G4};
		margin-top: 0.4rem;
		text-decoration: line-through;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}

	.original-price {
		color: ${({ selectionCount }) =>
			selectionCount ? colors.GREY_DS.G2 : colors.GREY_DS.G4a};
		${getFontDetailsByLabel(TYPE_LABELS.TABLE_LARGE_HEAVY)};
	}
`;

const CorePersonSelection = styled.div`
	position: relative;
	width: 100%;
	box-sizing: border-box;
	display: grid;
	grid-row-gap: 2.4rem;

	.person-profile {
		display: grid;
		grid-template-columns: 40rem max-content auto;
		width: 100%;
		box-sizing: border-box;
		font-family: ${fonts.HALYARD.TEXT};

		.profile-description {
			margin-right: 2.4rem;

			.profile-type {
				width: 100%;
				margin: 0;
				text-transform: capitalize;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
				color: ${colors.GREY['44']};
			}

			.profile-text {
				width: 100%;
				margin-top: 0.8rem;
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
					font-size: 1.2em;
					font-weight: 500;
					color: ${colors.CHARCOAL};
					text-align: right;
				}

				.original-price {
					margin: 0;
					font-size: 1.2em;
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
			margin-right: 2rem;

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
		padding: 1em 0;
		margin-top: 2em;

		.split-left {
			span {
				font-size: 1.6em;
				color: ${colors.CHARCOAL};
				font-weight: 900;
			}
		}

		.split-right {
			span {
				font-family: ${fonts.HALYARD.DISPLAY};
				font-size: 1.6em;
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
		font-size: 1.4em;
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
			padding: 2em;
			bottom: 0;
			width: 100%;
			background-color: ${colors.WHITE};
			display: flex;
			flex-direction: column;

			.title {
				width: 100%;
				font-size: 1.6em;
				color: ${colors.CHARCOAL};
				font-weight: 900;
				margin: 0;
				text-transform: capitalize;
				padding-bottom: 1em;
				margin-bottom: 0.5em;
				border-bottom: solid 0.5px ${colors.GREY[88]};
			}

			.person-profile {
				height: 7em;
				position: relative;
				align-items: flex-start;
				margin: 0;
				padding: 1.5em 0;

				.profile-description {
					margin-right: 2rem;
					width: auto;
					flex: 1;
					flex-wrap: nowrap;

					.profile-type,
					.profile-text {
						width: initial;
						display: inline-block;
					}

					.profile-text {
						margin-top: 0.3em;
						margin-left: 1em;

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
						bottom: 0.9em;
						width: initial;
						font-size: 1.2rem;
						font-weight: 400;

						&:after {
							content: '';
						}

						.final-price {
							margin: 0;
							font-size: 1.2em;
							font-weight: 400;
							color: ${colors.CHARCOAL};
						}

						.original-price {
							display: none;
							margin: 0 0.5em;
							font-size: 1.2em;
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
					bottom: 0.9em;
					width: 10em;
					font-size: 1.2rem;
					font-weight: 400;

					&:after {
						content: '';
					}

					.list-price {
						margin: 0;
						font-family: ${fonts.HALYARD.DISPLAY};
						font-size: 1.2em;
						font-weight: 400;
						color: ${colors.CHARCOAL};
						text-align: right;
					}
				}
			}

			.core-button {
				width: 12.6rem;
				margin-top: 1em;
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
			grid-template-areas 'profile picker price' 'description description description';

			.profile-description {
				grid-area: profile;

				.profile-type {
					font-weight: 500;
					font-size: 1.5rem;
					line-height: 2rem;
				}

				.profile-text {
					color: ${colors.GREY_DS.G2};
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
				}
			}

			.core-number-picker {
				grid-area: picker;
				display: flex;
				align-items: center;
				margin-left: 0;

				.action-handle {
					height: 3.2rem;
					width: 3.2rem;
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
				grid-area: price;
				margin-right: 0;

				.list-price {
					${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)};
					color: ${colors.GREY['44']};
					display: flex;
					flex-direction: column;
					align-items: end;
				}
			}
		}

		.profile-description-wrapper {
			grid-area: description;
			margin-top: 0.8rem;

			.profile-description-text {
				color: ${colors.GREY_DS.G3};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			}
		}
	}
`;

type Props = {
	tourGroupId: number;
	finalProfilePersons: any;
	selectionMap: any;
	currency: any;
	onPersonSelectionChange: (...args: any[]) => any;
};

class TourPersonSelection extends React.Component<Props> {
	getTotalSelections = () =>
		this.props.selectionMap.reduce(
			(people: any, total: any) => total + people,
		);

	handleSelectionChange = (personType: any, val: any, changeQuery: any) => {
		// @ts-expect-error TS(2339): Property 'trackOnPersonChange' does not exist on t... Remove this comment to see the full error message
		const { onPersonSelectionChange, selectionMap, trackOnPersonChange } =
			this.props;
		if (trackOnPersonChange)
			trackOnPersonChange({ paxType: personType, paxCount: val });
		const updatedSelectionMap = {
			...selectionMap,
			[personType.toUpperCase()]: val,
		};
		onPersonSelectionChange(updatedSelectionMap, changeQuery);
	};

	// @ts-expect-error TS(7006): Parameter 'profile' implicitly has an 'any' type.
	renderProfile = (profile, i, data, isOverlay = false) => {
		const {
			currency,
			selectionMap,
			// @ts-expect-error TS(2339): Property 'inventory' does not exist on type 'Reado... Remove this comment to see the full error message
			inventory,
			tourGroupId: id,
			// @ts-expect-error TS(2339): Property 'pricing' does not exist on type 'Readonl... Remove this comment to see the full error message
			pricing,
		} = this.props;

		// @ts-expect-error TS(2345): Argument of type 'number' is not assignable to par... Remove this comment to see the full error message
		const bookingId = parseInt(id, 0);
		const { paxValidation, paxAvailability, tourId } = inventory;
		const isBroadwayShow = isBroadwayShowfromBookingUtils(bookingId);
		const tour = getTour(pricing, tourId);

		const { type, listingPrice, retailPrice } = profile;
		const { ageFrom, ageTo, displayName, description } =
			paxValidation?.[type] || {};
		// @ts-expect-error TS(2448): Block-scoped variable 'minPax' used before its dec... Remove this comment to see the full error message
		let selectionCount = selectionMap?.[type] ?? minPax;
		const { minPax, maxPax } = getMinMaxPaxForPaxType({
			paxAvailability,
			paxValidation,
			paxType: type,
			selectionMap,
			tour,
		});

		if (selectionCount === 1 && isBroadwayShow) {
			selectionCount = 2;
			(this as any).onPickerChange(type, 2);
		} else if (selectionCount % 2 === 1 && isBroadwayShow) {
			selectionCount -= 1;
			(this as any).onPickerChange(type, selectionCount);
		}

		const hasDiscount = retailPrice > listingPrice;

		const showPrice =
			listingPrice * (isOverlay ? 1 : Math.max(selectionCount, 1));
		const originalPrice =
			retailPrice * (isOverlay ? 1 : Math.max(selectionCount, 1));

		const profileText = getProfileText(ageFrom, ageTo);

		return (
			<div key={type} className='person-profile'>
				<div className='profile-description'>
					<LP className='profile-type'>
						{strings.CP_PERSON_TYPES[type]?.singular || displayName}
					</LP>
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
								{' '}
								{formatPrice(showPrice, currency)}{' '}
								{isOverlay ? strings.EACH : ''}
							</span>

							<Conditional if={hasDiscount}>
								<span className='scratch-price'>
									{formatPrice(originalPrice, currency)}
								</span>
							</Conditional>
						</p>
					</PriceWrapper>
				</div>

				<Conditional if={description}>
					<div className='profile-description-wrapper'>
						<p className='profile-description-text'>
							{description}
						</p>
					</div>
				</Conditional>
			</div>
		);
	};

	render() {
		const { finalProfilePersons } = this.props;
		return (
			<TourPersonSelectionWrapper>
				<CorePersonSelection>
					{finalProfilePersons.map(this.renderProfile)}
				</CorePersonSelection>
			</TourPersonSelectionWrapper>
		);
	}
}

export default TourPersonSelection;
