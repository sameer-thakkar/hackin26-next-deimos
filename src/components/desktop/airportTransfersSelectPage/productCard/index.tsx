import Image from 'next/image';

import { Icon } from '@headout/eevee';
import Luggage from '@headout/onix/web/ui/stroke/Luggage';
import Users from '@headout/onix/web/ui/stroke/Users';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import Price from 'Components/common/price';

import { usePushToCheckout } from 'Hooks/privateAirportTransfers/usePushToCheckout';
import type { TAirportTransfersFetchQuotesResponse } from 'Utils/airportTransfers/types';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import SedanSvg from 'Static/svg/desktop/airportTransfers/sedan.svg';

import {
	descriptorIconStyles,
	descriptorRowStyles,
	IncludesFees,
	StyledImageContainer,
	StyledProductCardContainer,
} from './style';

export const SelectPageProductCard = ({
	quote,
	index,
	isMobile,
}: {
	quote: TAirportTransfersFetchQuotesResponse['quotes'][0];
	index: number;
	isMobile?: boolean;
}) => {
	const { price, vehicle, priceCurrency, quoteId } = quote;

	const vehicleCategoryReadableName = vehicle.vehicleCategory
		.split('_')
		.map(word =>
			['SUV', 'MPV'].includes(word)
				? { SUV: 'SUV', MPV: 'MPV' }[word]
				: capitalizeFirstLetter(word),
		)
		.join(' ');

	const pushToCheckout = usePushToCheckout({
		quoteId,
		index,
	});

	const handleSelectButtonClick = () => {
		pushToCheckout();
	};

	const descriptorTextStyles = css({
		marginLeft: 'space.2',
		color: 'semantic.text.grey.2',
		textStyle: isMobile ? 'ui.label.regular' : 'ui.label.medium',
	});

	return (
		<StyledProductCardContainer
			onClick={handleSelectButtonClick}
			data-qa-marker={`product-card-${index + 1}`}
		>
			<StyledImageContainer>
				{vehicle.vehicleImageUrl ? (
					<Image
						src={vehicle.vehicleImageUrl}
						alt='vehicle image'
						layout='fill'
						objectFit='contain'
					/>
				) : (
					<Image
						src={SedanSvg}
						alt='vehicle image'
						layout='fill'
						objectFit='contain'
					/>
				)}
			</StyledImageContainer>

			<h2
				className={css({
					textStyle: 'heading.regular',
					marginBottom: 'space.4',
					color: 'semantic.text.grey.1',
				})}
			>
				{vehicleCategoryReadableName}
			</h2>

			<div
				className={css({
					display: 'flex',
					flexDirection: 'row',
					alignItems: 'center',
				})}
			>
				{['Free cancellation', 'Free waiting time', 'Meet & greet'].map(
					(booster, index) => (
						<>
							<span
								className={css({
									textStyle: isMobile
										? 'ui.label.small'
										: 'ui.label.regular',
									color: 'semantic.text.grey.3',
									marginRight: 'space.6',
								})}
								key={booster}
							>
								{booster}
							</span>
							<Conditional if={index !== 2}>
								<span
									className={css({
										marginRight: 'space.6',
										marginTop: 'space.2',
										backgroundColor:
											'semantic.icon.grey.disabled.2',
										textStyle: isMobile
											? 'ui.label.small'
											: 'ui.label.regular',
										content: '""',
										height: '4px',
										width: '4px',
										borderRadius: '50%',
									})}
								></span>
							</Conditional>
						</>
					),
				)}
			</div>

			<div
				className={css({
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'start',
					marginTop: 'space.12',
					gap: 'space.8',
				})}
			>
				<div className={descriptorRowStyles}>
					<Icon svg={Users} className={descriptorIconStyles} />
					<span className={descriptorTextStyles}>
						{vehicle.paxCapacity.GENERAL}{' '}
						{`guest${vehicle.paxCapacity.GENERAL > 1 ? 's' : ''}`}
					</span>
				</div>
				<div className={descriptorRowStyles}>
					<Icon svg={Luggage} className={descriptorIconStyles} />
					<span className={descriptorTextStyles}>
						{vehicle.luggageCapacity} medium sized luggage
					</span>
				</div>
			</div>

			<div
				className={css({
					marginTop: 'space.16',
					display: 'flex',
					flexDirection: 'row',
					justifyContent: 'space-between',
					gap: 'space.12',
				})}
			>
				<div
					className={css({
						display: 'flex',
						flexDirection: 'column',
						marginBottom: 'space.2',
						justifyContent: 'end',
					})}
				>
					<div
						className={css({
							display: 'flex',
							flexDirection: 'row',
							alignItems: 'center',
							textStyle: 'ui.label.small',
							color: 'semantic.text.grey.3',
							gap: 'space.4',
						})}
					>
						<Conditional if={price.listingPrice}>
							for{' '}
							<Price
								className={css({
									textStyle: 'ui.label.strike.small',
									color: 'semantic.text.grey.3',
								})}
								currencyCode={priceCurrency}
								amount={price.listingPrice}
							/>
						</Conditional>
					</div>
					<div
						className={css({
							display: 'flex',
							flexDirection: 'row',
							alignItems: 'center',
							gap: 'space.4',
						})}
					>
						<Price
							className={css({
								textStyle: 'ui.label.large.heavy',
								color: 'semantic.text.grey.1',
							})}
							currencyCode={priceCurrency}
							amount={price.retailPrice}
						/>
					</div>
				</div>

				<IncludesFees>
					<span
						className={css({
							color: 'semantic.text.grey.3',
							textStyle: 'ui.label.small',
						})}
					>
						Final price
					</span>
					<span
						className={css({
							color: 'semantic.text.grey.2',
							textStyle: 'subheading.regular',
						})}
					>
						No extra charges
					</span>
				</IncludesFees>
			</div>
		</StyledProductCardContainer>
	);
};
