/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components */
import Image from 'Components/common/image';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { strings } from 'Constants/strings';

const CityDisplayName = styled.div`
	&.city-display-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
	}
`;

const CityCountryName = styled.span`
	&.city-country-name {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;
const CityCardLink = styled.a`
	&.city-card-link-wrapper {
		width: 18em;
		height: 26em;
		margin: 1em 2.4em 2.4em 0;
	}
`;

class CityCard extends React.PureComponent {
	static propTypes = {
		city: PropTypes.object,
		className: PropTypes.string,
		clickUrl: PropTypes.string,
		pageHref: PropTypes.string,
	};

	getCityCard() {
		const { city, className, pageHref } = this.props;
		if (!city || !city?.discoverable) return null;
		const {
			imageURL,
			displayName,
			country: { displayName: countryDisplayName },
		} = city;
		return (
			<Link prefetch={false} href={pageHref ?? ''} passHref>
				<CityCardLink className='city-card-link-wrapper block'>
					<div className={`city-card-v2-wrapper ${className || ''}`}>
						<div className='city-card'>
							<div className='city-image-wrapper'>
								<Image
									className='city-image'
									src={imageURL}
									width={180}
									height={180}
									alt={displayName}
								/>
							</div>
							<div className='city-bottom-wrapper'>
								<div className='city-title'>
									<CityDisplayName
										className={'city-display-name'}
									>
										{strings.formatString(
											strings.THINGS_TO_DO_IN_CITY,
											displayName,
										)}
									</CityDisplayName>
								</div>
								<div className='city-tag-line'>
									<CityCountryName
										className={'city-country-name'}
									>
										{countryDisplayName}
									</CityCountryName>
								</div>
							</div>
						</div>
					</div>
				</CityCardLink>
			</Link>
		);
	}

	render() {
		return this.getCityCard();
	}
}

export default CityCard;
